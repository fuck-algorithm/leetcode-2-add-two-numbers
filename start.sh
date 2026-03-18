#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_ROOT"

SERVICE_NAME="$(basename "$PROJECT_ROOT")-dev"
PORT_FILE="$PROJECT_ROOT/.codex-service-port"

export PM2_HOME="$PROJECT_ROOT/.pm2"
mkdir -p "$PM2_HOME"

pick_random_port() {
  if command -v shuf >/dev/null 2>&1; then
    shuf -i 30000-65535 -n 1
    return
  fi
  echo $((30000 + RANDOM % 35536))
}

pick_port() {
  if [[ "${PORT:-}" =~ ^[0-9]+$ ]] && (( PORT >= 30000 && PORT <= 65535 )); then
    echo "$PORT"
    return
  fi

  if [[ -f "$PORT_FILE" ]]; then
    local saved
    saved="$(tr -dc '0-9' < "$PORT_FILE" | head -c 5)"
    if [[ "$saved" =~ ^[0-9]+$ ]] && (( saved >= 30000 && saved <= 65535 )); then
      echo "$saved"
      return
    fi
  fi

  pick_random_port
}

PORT="$(pick_port)"
echo "$PORT" > "$PORT_FILE"

if [[ ! -d node_modules ]]; then
  npm install
fi

if pm2 describe "$SERVICE_NAME" >/dev/null 2>&1; then
  PORT="$PORT" pm2 restart "$SERVICE_NAME" --update-env
else
  PORT="$PORT" pm2 start npm --name "$SERVICE_NAME" --cwd "$PROJECT_ROOT" -- run dev -- --host 0.0.0.0 --port "$PORT"
fi

attempt=0
until curl -sSf "http://127.0.0.1:$PORT" >/dev/null 2>&1; do
  attempt=$((attempt + 1))
  if (( attempt > 30 )); then
    echo "服务启动失败，检查 PM2 日志"
    pm2 logs "$SERVICE_NAME" --lines 120 --nostream || true
    exit 1
  fi
  sleep 1
done

pm2 status "$SERVICE_NAME"

echo "frontend_url=http://127.0.0.1:$PORT/"
echo "pm2_service[$SERVICE_NAME]=http://127.0.0.1:$PORT/"
