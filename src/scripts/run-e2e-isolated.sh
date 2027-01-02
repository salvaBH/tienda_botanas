#!/usr/bin/env bash
set -euo pipefail

# DT-06: Suite Playwright en entorno 100% aislado (base de datos efímera pb_data_test)
# Nunca toca la base de desarrollo (pb_data) ni la base de producción.

SRC_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ROOT_DIR="$(cd "$SRC_DIR/.." && pwd)"
PB_BIN="$ROOT_DIR/backend/pocketbase/.bin/pocketbase"
PB_MIGRATIONS="$ROOT_DIR/backend/pocketbase/pb_migrations"
PB_HOOKS="$ROOT_DIR/backend/pocketbase/pb_hooks"

PB_PORT="8091"
VITE_PORT="5174"
TEST_DATA_DIR="/tmp/mexicanitos_pb_data_test_$$"

PB_PID=""
VITE_PID=""

cleanup() {
  if [ -n "$VITE_PID" ]; then kill "$VITE_PID" 2>/dev/null || true; fi
  if [ -n "$PB_PID" ]; then kill "$PB_PID" 2>/dev/null || true; fi
  rm -rf "$TEST_DATA_DIR"
}
trap cleanup EXIT

mkdir -p "$TEST_DATA_DIR"

echo "==> [DT-06] Inicializando base efímera de PocketBase en $TEST_DATA_DIR (puerto $PB_PORT)..."
"$PB_BIN" migrate up --dir="$TEST_DATA_DIR" --migrationsDir="$PB_MIGRATIONS" > /dev/null
"$PB_BIN" superuser upsert "qa-admin@mexicanitos.test" "AdminQA2026!" --dir="$TEST_DATA_DIR" > /dev/null

MXT_E2E_MODE=1 "$PB_BIN" serve \
  --http="127.0.0.1:$PB_PORT" \
  --dir="$TEST_DATA_DIR" \
  --migrationsDir="$PB_MIGRATIONS" \
  --hooksDir="$PB_HOOKS" \
  --hooksWatch=false > "$TEST_DATA_DIR/pb.log" 2>&1 &
PB_PID=$!

for i in $(seq 1 30); do
  if curl -sf "http://127.0.0.1:$PB_PORT/api/health" > /dev/null; then
    break
  fi
  sleep 0.3
done

echo "==> [DT-06] Iniciando Vite de pruebas en puerto $VITE_PORT apuntando a 127.0.0.1:$PB_PORT..."
(
  cd "$SRC_DIR"
  VITE_POCKETBASE_URL="http://127.0.0.1:$PB_PORT" npx vite --port "$VITE_PORT" --strictPort > "$TEST_DATA_DIR/vite.log" 2>&1
) &
VITE_PID=$!

for i in $(seq 1 30); do
  if curl -sf "http://localhost:$VITE_PORT/" > /dev/null; then
    break
  fi
  sleep 0.3
done

echo "==> [DT-06] Ejecutando suite Playwright completa (Tienda + Panel Admin Fase 3)..."
cd "$SRC_DIR"
E2E_BASE_URL="http://localhost:$VITE_PORT" \
E2E_PB_URL="http://127.0.0.1:$PB_PORT" \
E2E_ADMIN_EMAIL="qa-admin@mexicanitos.test" \
E2E_ADMIN_PASSWORD="AdminQA2026!" \
npx playwright test "$@"
