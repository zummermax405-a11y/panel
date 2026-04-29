# ShadowVPN

ShadowVPN — это панель управления VPN с современным интерфейсом и сервисным API.
Цель проекта — обеспечить безопасный, удобный и расширяемый инструмент для управления VPN-клиентами, ключами, сроками действия и поддержкой нескольких протоколов.

## Структура

- `backend/` — серверная часть на Node.js + TypeScript + Express
- `frontend/` — клиентская панель на React + TypeScript + Vite

## Основные возможности

- аутентификация и маршрутизация API
- управление клиентами VPN
- поддержка различных протоколов
- управление сроком действия ключей и статусом клиентов
- современный адаптивный интерфейс

## Запуск

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Разовая команда развертывания на сервере

### Для сервера в Германии (или любого Linux VPS)

```bash
curl -fsSL https://raw.githubusercontent.com/your-user/ShadowVPN/main/install.sh | sudo bash -s <ваш-github-репо> <домен.com> 4000
```

**Пример:**

```bash
curl -fsSL https://raw.githubusercontent.com/yourname/ShadowVPN/main/install.sh | sudo bash -s https://github.com/yourname/ShadowVPN.git vpn.example.de 4000
```

Эта команда автоматически:
- ✅ Установит Node.js, nginx, git
- ✅ Клонирует репозиторий
- ✅ Установит зависимости и соберёт backend/frontend
- ✅ Создаст systemd сервис для автозапуска
- ✅ Настроит nginx как обратный прокси
- ✅ Откроет ports 80/443 в firewall
- ✅ Запустит всё на продакшене

### Или с использованием SSH

Если у вас уже настроен SSH ключ в `~/.ssh/config`:

```bash
bash remote-deploy.sh user@server.de https://github.com/yourname/ShadowVPN.git vpn.example.de 4000
```

---

