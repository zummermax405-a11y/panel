#!/usr/bin/env bash
set -e

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║           ShadowVPN Deployment Script v1.0                    ║"
echo "║                                                                ║"
echo "║  Требования: Ubuntu/Debian, Node.js 18+, nginx, git          ║"
echo "╚════════════════════════════════════════════════════════════════╝"

# Проверка привилегий
if [ "$EUID" -ne 0 ]; then 
  echo "❌ Этот скрипт требует прав root (запустите с sudo)"
  exit 1
fi

# Переменные
PROJECT_PATH="/opt/shadowvpn"
GITHUB_REPO="${1:-}"
DOMAIN="${2:-localhost}"
PORT_BACKEND="${3:-4000}"
BACKEND_USER="shadowvpn"
BACKEND_GROUP="shadowvpn"

if [ -z "$GITHUB_REPO" ]; then
  echo "❌ Использование: sudo bash deploy.sh <github-repo-url> [domain] [port]"
  echo "   Пример: sudo bash deploy.sh https://github.com/user/ShadowVPN.git vpn.example.com 4000"
  exit 1
fi

echo ""
echo "📋 Параметры установки:"
echo "   Репозиторий: $GITHUB_REPO"
echo "   Домен: $DOMAIN"
echo "   Порт backend: $PORT_BACKEND"
echo "   Путь проекта: $PROJECT_PATH"
echo ""

# Шаг 1: Установить зависимости
echo "📦 Установка зависимостей..."
apt-get update
apt-get install -y curl git nodejs npm nginx

# Проверка Node.js версии
NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  echo "❌ Требуется Node.js 18+, найдено: $(node --version)"
  exit 1
fi

# Шаг 2: Создать пользователя для сервиса
if id "$BACKEND_USER" &>/dev/null; then
  echo "✓ Пользователь $BACKEND_USER уже существует"
else
  echo "👤 Создание пользователя $BACKEND_USER..."
  useradd -r -s /bin/bash -d "$PROJECT_PATH" "$BACKEND_USER"
fi

# Шаг 3: Клонировать репозиторий
if [ -d "$PROJECT_PATH" ]; then
  echo "🔄 Обновление репозитория..."
  cd "$PROJECT_PATH"
  git pull origin main || git pull origin master
else
  echo "📥 Клонирование репозитория..."
  git clone "$GITHUB_REPO" "$PROJECT_PATH"
  cd "$PROJECT_PATH"
fi

# Шаг 4: Установить backend
echo "🔧 Установка backend..."
cd "$PROJECT_PATH/backend"
npm install --production
npm run build

# Шаг 5: Создать .env для backend
if [ ! -f .env ]; then
  echo "🔐 Создание .env файла..."
  JWT_SECRET=$(openssl rand -base64 32)
  cat > .env <<EOF
HOST=127.0.0.1
PORT=$PORT_BACKEND
CORS_ORIGIN=http://$DOMAIN
JWT_SECRET=$JWT_SECRET
DATABASE_FILE=$PROJECT_PATH/backend/shadowvpn.db
NODE_ENV=production
EOF
  echo "✓ .env создан с случайным JWT_SECRET"
fi

# Шаг 6: Установить frontend
echo "🎨 Установка frontend..."
cd "$PROJECT_PATH/frontend"
npm install --production
npm run build

# Шаг 7: Установить systemd service
echo "🚀 Установка systemd service..."
cp "$PROJECT_PATH/backend/shadowvpn-backend.service" /etc/systemd/system/
sed -i "s|/opt/shadowvpn|$PROJECT_PATH|g" /etc/systemd/system/shadowvpn-backend.service
sed -i "s|shadowvpn|$BACKEND_USER|g" /etc/systemd/system/shadowvpn-backend.service

systemctl daemon-reload
systemctl enable shadowvpn-backend.service

# Шаг 8: Установить права доступа
echo "🔐 Установка прав доступа..."
chown -R "$BACKEND_USER:$BACKEND_GROUP" "$PROJECT_PATH"
chmod -R 755 "$PROJECT_PATH"

# Шаг 9: Настроить nginx
echo "🌐 Настройка nginx..."
NGINX_CONF="/etc/nginx/sites-available/shadowvpn"
cp "$PROJECT_PATH/nginx.conf" "$NGINX_CONF"
sed -i "s|/opt/shadowvpn|$PROJECT_PATH|g" "$NGINX_CONF"
sed -i "s|127.0.0.1:4000|127.0.0.1:$PORT_BACKEND|g" "$NGINX_CONF"
sed -i "s|server_name _;|server_name $DOMAIN;|g" "$NGINX_CONF"

# Включить сайт в nginx
if [ ! -f /etc/nginx/sites-enabled/shadowvpn ]; then
  ln -s "$NGINX_CONF" /etc/nginx/sites-enabled/shadowvpn
fi

# Отключить default конфиг если существует
rm -f /etc/nginx/sites-enabled/default

# Проверить конфиг nginx
nginx -t

# Шаг 10: Запустить сервисы
echo "▶️  Запуск сервисов..."
systemctl restart nginx
systemctl start shadowvpn-backend.service
sleep 3

# Проверка статуса
if systemctl is-active --quiet shadowvpn-backend.service; then
  echo "✅ Backend запущен"
else
  echo "❌ Backend не запустился"
  systemctl status shadowvpn-backend.service
  exit 1
fi

if systemctl is-active --quiet nginx; then
  echo "✅ Nginx запущен"
else
  echo "❌ Nginx не запустился"
  exit 1
fi

# Шаг 11: Открыть порты в firewall
echo "🔥 Настройка firewall..."
ufw allow 22/tcp || true
ufw allow 80/tcp || true
ufw allow 443/tcp || true
ufw --force enable || true

# Итог
echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                    ✅ УСТАНОВКА ЗАВЕРШЕНА                     ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
echo "🌐 Доступ к панели: http://$DOMAIN"
echo "📍 API Backend:     http://$DOMAIN/api"
echo ""
echo "📝 Полезные команды:"
echo "   Статус backend:     sudo systemctl status shadowvpn-backend"
echo "   Логи backend:       sudo journalctl -u shadowvpn-backend -f"
echo "   Перезагрузка:       sudo systemctl restart shadowvpn-backend"
echo "   Статус nginx:       sudo systemctl status nginx"
echo ""
echo "🔐 HTTPS (Let's Encrypt):"
echo "   sudo apt-get install certbot python3-certbot-nginx"
echo "   sudo certbot --nginx -d $DOMAIN"
echo ""
echo "💾 Данные хранятся в: $PROJECT_PATH/backend/shadowvpn.db"
echo "⚙️  Конфиг nginx:       /etc/nginx/sites-available/shadowvpn"
echo ""
