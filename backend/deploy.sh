#!/usr/bin/env bash
set -e

# ShadowVPN deploy helper for Linux server
# Запуск: bash deploy.sh

PROJECT_DIR="$(pwd)"
cd "$PROJECT_DIR/backend"

# Установить зависимости и собрать сервер
npm install
npm run build

# Подготовить переменные окружения
if [ ! -f .env ]; then
  cp ../.env.example .env
  echo "# Настройте .env перед запуском" >> .env
fi

# Убедиться, что базу можно инициализировать
node dist/app.js &
PID=$!
sleep 3
kill $PID || true

printf "\nГотово. Запустите сервер командой:\n"
printf "cd %s/backend && npm run start\n" "$PROJECT_DIR"
printf "Если нужна служба systemd, создайте unit-файл на сервере и укажите NODE_ENV=production.\n"
