#!/usr/bin/env bash
set -euo pipefail

# Script de liberación controlada a Producción (VPS Hostinger: mexicanitos.mx)
# Uso: ./deploy/deploy.sh [--force]

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
VPS_HOST="${VPS_HOST:-vps-mexicanitos}"
REMOTE_BASE="/opt/mexicanitos"
FORCE="${1:-}"

if [ "$FORCE" != "--force" ]; then
  CURRENT_BRANCH="$(git -C "$ROOT_DIR" rev-parse --abbrev-ref HEAD)"
  if [ "$CURRENT_BRANCH" != "main" ]; then
    echo "ERROR: Estás en la rama '$CURRENT_BRANCH'. Cambia a 'main' para desplegar a Producción (o usa --force)."
    exit 1
  fi
  if [ -n "$(git -C "$ROOT_DIR" status --porcelain)" ]; then
    echo "ERROR: Hay cambios sin confirmar en Git. Haz commit antes de desplegar (o usa --force)."
    exit 1
  fi
fi

echo "==> 1/5 Compilando Tienda Mexicanitos para https://api.mexicanitos.mx ..."
(
  cd "$ROOT_DIR/src"
  VITE_POCKETBASE_URL="https://api.mexicanitos.mx" npm run build
)

echo "==> 2/5 Preparando directorios y permisos no-root (uid 1000) en $VPS_HOST ..."
ssh -o BatchMode=yes "$VPS_HOST" "mkdir -p $REMOTE_BASE/site $REMOTE_BASE/backend/pocketbase/pb_data && chown -R 1000:1000 $REMOTE_BASE/backend/pocketbase/pb_data"

echo "==> 3/5 Sincronizando backend PocketBase (Dockerfile, compose, migraciones y hooks) ..."
rsync -az --delete \
  --exclude 'pb_data' \
  --exclude '.bin' \
  "$ROOT_DIR/backend/pocketbase/" \
  "$VPS_HOST:$REMOTE_BASE/backend/pocketbase/"

echo "==> 4/5 Sincronizando sitio compilado y reiniciando contenedor PocketBase ..."
rsync -az --delete \
  "$ROOT_DIR/src/dist/" \
  "$VPS_HOST:$REMOTE_BASE/site/"

ssh -o BatchMode=yes "$VPS_HOST" "chmod -R a+rX $REMOTE_BASE/site && cd $REMOTE_BASE/backend/pocketbase && docker compose up -d --build --force-recreate"

echo "==> 5/5 Verificando salud y privacidad en producción ..."
sleep 4
curl -sf https://mexicanitos.mx/ > /dev/null
curl -sf https://api.mexicanitos.mx/api/health
echo ""
PRIV_CODE="$(curl -s -o /dev/null -w "%{http_code}" https://api.mexicanitos.mx/api/collections/customers/records)"
if [ "$PRIV_CODE" != "403" ]; then
  echo "ALERTA: customers respondió HTTP $PRIV_CODE (se esperaba 403)"
  exit 1
fi

echo "==> Despliegue verificado con éxito en https://mexicanitos.mx (privacidad 403 OK)"
