# ShadowVPN — Инструкция по развертыванию

## 📋 Предварительно

1. Создайте репозиторий на GitHub (например `https://github.com/yourname/ShadowVPN`)
2. Загрузите весь проект туда:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourname/ShadowVPN.git
   git push -u origin main
   ```
3. Убедитесь, что `install.sh` имеет права на выполнение:
   ```bash
   chmod +x install.sh
   ```

---

## 🚀 ОДНА КОМАНДА ДЛЯ РАЗВЕРТЫВАНИЯ

Всё что нужно выполнить на сервере в Германии:

```bash
curl -fsSL https://raw.githubusercontent.com/yourname/ShadowVPN/main/install.sh | sudo bash -s https://github.com/yourname/ShadowVPN.git vpn.example.de 4000
```

**Замените:**
- `yourname` → на ваше имя на GitHub
- `vpn.example.de` → на ваш домен (или IP сервера)
- `4000` → на нужный вам порт (опционально)

---

## ✅ Что произойдет автоматически

1. ✓ Установятся все зависимости (Node.js, npm, nginx)
2. ✓ Клонируется ваш репозиторий в `/opt/shadowvpn`
3. ✓ Установятся npm-пакеты для backend и frontend
4. ✓ Собежится backend и frontend (`npm run build`)
5. ✓ Создается systemd сервис для автозапуска
6. ✓ Настраивается nginx как обратный прокси
7. ✓ Открываются порты в firewall (80, 443, 22)
8. ✓ Сервис запускается и включается в автозагрузку

---

## 🔐 Логин после развертывания

**Email:** `admin@shadowvpn.local`  
**Пароль:** `ShadowVPN123`

Пожалуйста, измените пароль после первого входа!

---

## 📞 Полезные команды после установки

### Проверить статус
```bash
sudo systemctl status shadowvpn-backend
sudo systemctl status nginx
```

### Посмотреть логи backend
```bash
sudo journalctl -u shadowvpn-backend -f
```

### Перезагрузить backend
```bash
sudo systemctl restart shadowvpn-backend
```

### Посмотреть порты
```bash
sudo netstat -tlnp | grep -E '4000|80|443'
```

---

## 🔒 Включить HTTPS (Let's Encrypt)

После успешной установки:

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d vpn.example.de
```

Certbot автоматически обновит nginx конфиг и будет автоматически ренювить сертификат.

---

## 📁 Структура на сервере

```
/opt/shadowvpn/
├── backend/
│   ├── dist/           # Скомпилированный код
│   ├── src/            # TypeScript исходники
│   ├── shadowvpn.db    # SQLite база данных
│   └── .env            # Переменные окружения
├── frontend/
│   ├── dist/           # Собранное фронтенд приложение
│   └── src/            # React исходники
└── nginx.conf          # Конфиг обратного прокси
```

---

## 🔧 Изменить конфигурацию

### Изменить порт backend
```bash
sudo nano /opt/shadowvpn/backend/.env
# Измените PORT=4000 на нужный
sudo systemctl restart shadowvpn-backend
```

### Изменить домен в nginx
```bash
sudo nano /etc/nginx/sites-available/shadowvpn
# Измените server_name на новый домен
sudo nginx -t
sudo systemctl restart nginx
```

---

## ⚠️ Решение проблем

### Backend не запускается
```bash
sudo journalctl -u shadowvpn-backend -n 50
```

### Nginx ошибка
```bash
sudo nginx -t
sudo systemctl status nginx
```

### База данных повреждена
```bash
rm /opt/shadowvpn/backend/shadowvpn.db
sudo systemctl restart shadowvpn-backend
# База будет пересоздана
```

---

## 🔄 Обновление проекта

Если вы обновили код в GitHub:

```bash
cd /opt/shadowvpn
git pull origin main
cd backend && npm run build
cd ../frontend && npm run build
sudo systemctl restart shadowvpn-backend
sudo systemctl restart nginx
```

---

## 📊 Мониторинг

### Использование памяти
```bash
ps aux | grep node
```

### Использование диска
```bash
df -h /opt/shadowvpn
```

### Лог доступа nginx
```bash
sudo tail -f /var/log/nginx/access.log
```

---

## 🛑 Отключение / Удаление

### Остановить сервис
```bash
sudo systemctl stop shadowvpn-backend
```

### Удалить полностью
```bash
sudo systemctl disable shadowvpn-backend
sudo rm /etc/systemd/system/shadowvpn-backend.service
sudo rm -rf /opt/shadowvpn
sudo rm /etc/nginx/sites-enabled/shadowvpn
sudo rm /etc/nginx/sites-available/shadowvpn
sudo systemctl restart nginx
```

---

## 📝 Примечания

- База данных SQLite хранится в `/opt/shadowvpn/backend/shadowvpn.db`
- JWT токены истекают через 8 часов
- Для продакшена измените `JWT_SECRET` на случайную строку
- Все логи systemd доступны через `journalctl`

---

**Готово! Панель ShadowVPN должна быть доступна по адресу `http://vpn.example.de` или `https://vpn.example.de` (после настройки HTTPS).**
