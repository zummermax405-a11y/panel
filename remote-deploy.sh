#!/usr/bin/env bash

# Быстрый скрипт для запуска установки на удалённом сервере через SSH
# Использование: bash remote-deploy.sh <user@host> <github-repo> [domain] [port]

if [ $# -lt 2 ]; then
  echo "Использование: bash remote-deploy.sh <user@host> <github-repo> [domain] [port]"
  echo ""
  echo "Примеры:"
  echo "  bash remote-deploy.sh root@192.168.1.100 https://github.com/user/ShadowVPN.git"
  echo "  bash remote-deploy.sh admin@vpn.example.com https://github.com/user/ShadowVPN.git vpn.example.com 4000"
  exit 1
fi

SSH_TARGET="$1"
GITHUB_REPO="$2"
DOMAIN="${3:-localhost}"
PORT="${4:-4000}"

echo "Подключение к $SSH_TARGET и запуск установки..."
echo ""

ssh "$SSH_TARGET" <<REMOTE_SCRIPT
  set -e
  cd /tmp
  curl -fsSL https://raw.githubusercontent.com/user/ShadowVPN/main/install.sh -o shadowvpn-install.sh || {
    echo "⚠️  Не удалось скачать скрипт отсюда. Попытка локальной установки..."
    exit 1
  }
  chmod +x shadowvpn-install.sh
  sudo bash shadowvpn-install.sh "$GITHUB_REPO" "$DOMAIN" "$PORT"
REMOTE_SCRIPT
