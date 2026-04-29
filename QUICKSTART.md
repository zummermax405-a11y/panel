# 🚀 БЫСТРЫЙ СТАРТ — Развертывание ShadowVPN в Германии

## ШАГ 1: Подготовка локально (на вашем ПК)

1. Терминал в папке проекта
2. Инициализируйте Git репозиторий (если еще нет):

```bash
git init
git add .
git commit -m "Initial ShadowVPN commit"
git branch -M main
```

3. Создайте репозиторий на GitHub: `https://github.com/yourname/ShadowVPN`

4. Загрузьте:

```bash
git remote add origin https://github.com/yourname/ShadowVPN.git
git push -u origin main
```

---

## ШАГ 2: Один запуск на сервере в Германии

Подключитесь к серверу SSH и выполните **одну единственную** команду:

```bash
curl -fsSL https://raw.githubusercontent.com/yourname/ShadowVPN/main/install.sh | sudo bash -s https://github.com/yourname/ShadowVPN.git vpn.example.de 4000
```

**Замените:**
- `yourname` → ваше имя/организация на GitHub  
- `vpn.example.de` → IP сервера или домен  
- `4000` → нужный порт (или оставьте как есть)

**Пример для реального сервера:**
```bash
curl -fsSL https://raw.githubusercontent.com/john/ShadowVPN/main/install.sh | sudo bash -s https://github.com/john/ShadowVPN.git 192.168.1.100 4000
```

---

## ШАГ 3: Дождитесь завершения

Скрипт будет работать ~2-5 минут. Вы увидите:

```
📦 Установка зависимостей...
🔧 Установка backend...
🎨 Установка frontend...
🚀 Запуск сервисов...
...
✅ УСТАНОВКА ЗАВЕРШЕНА
🌐 Доступ к панели: http://vpn.example.de
```

---

## ШАГ 4: Вход в панель

1. Откройте `http://vpn.example.de` в браузере (или `http://ip-сервера:4000`)
2. **Email:** `admin@shadowvpn.local`
3. **Пароль:** `ShadowVPN123`

---

## ✨ Что сделал скрипт

- ✅ Установил Node.js, nginx, git
- ✅ Клонировал репозиторий в `/opt/shadowvpn`
- ✅ Собрал backend и frontend
- ✅ Создал systemd сервис (автозапуск при перезагрузке)
- ✅ Настроил nginx как обратный прокси
- ✅ Открыл порты 80, 443, 22 в firewall
- ✅ Запустил всё в продакшене

---

## 📋 Важные команды после установки

```bash
# Статус сервиса
sudo systemctl status shadowvpn-backend

# Логи (последние 50 строк)
sudo journalctl -u shadowvpn-backend -n 50

# Перезагрузка
sudo systemctl restart shadowvpn-backend

# Остановка
sudo systemctl stop shadowvpn-backend
```

---

## 🔒 Включить HTTPS (опционально, но рекомендуется)

Если у вас есть домен (например `vpn.example.de`):

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d vpn.example.de
```

Certbot автоматически настроит HTTPS и будет автоматически ренювить сертификат.

---

## ⚠️ Если что-то не работает

1. **Backend не запускается:**
   ```bash
   sudo journalctl -u shadowvpn-backend -f
   ```

2. **Nginx ошибка:**
   ```bash
   sudo nginx -t
   ```

3. **БД повреждена:**
   ```bash
   rm /opt/shadowvpn/backend/shadowvpn.db
   sudo systemctl restart shadowvpn-backend
   ```

---

## 🎯 Итого

Одна команда → Полностью готовая ShadowVPN панель на вашем сервере!

```bash
curl -fsSL https://raw.githubusercontent.com/yourname/ShadowVPN/main/install.sh | sudo bash -s https://github.com/yourname/ShadowVPN.git vpn.example.de 4000
```

**Всё работает? Переходите в панель! 🚀**
