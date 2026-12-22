#!/usr/bin/env bash
set -euo pipefail

# Script de liberación rápida a Producción (VPS Hostinger: mexicanitos.mx)
# Uso: ./deploy/deploy.sh

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
VPS_HOST="${VPS_HOST:-vps-mexicanitos}"
REMOTE_BASE="/opt/mexicanitos"

echo "==> 1/4 Compilando Tienda Mexicanitos para https://api.mexicanitos.mx ..."
(
  cd "$ROOT_DIR/src"
  VITE_POCKETBASE_URL="https://api.mexicanitos.mx" npm run build
)

echo "==> 2/4 Preparando directorios en $VPS_HOST ($REMOTE_BASE) ..."
ssh -o BatchMode=yes "$VPS_HOST" "mkdir -p $REMOTE_BASE/site $REMOTE_BASE/backend/pocketbase/pb_data"

echo "==> 3/4 Sincronizando backend PocketBase (Dockerfile, compose, migraciones y hooks) ..."
rsync -az --delete \
  --exclude 'pb_data' \
  --exclude '.bin' \
  "$ROOT_DIR/backend/pocketbase/" \
  "$VPS_HOST:$REMOTE_BASE/backend/pocketbase/"

echo "==> 4/4 Sincronizando sitio compilado y reiniciando contenedor PocketBase ..."
rsync -az --delete \
  "$ROOT_DIR/src/dist/" \
  "$VPS_HOST:$REMOTE_BASE/site/"

ssh -o BatchMode=yes "$VPS_HOST" "chmod -R a+rX $REMOTE_BASE/site && cd $REMOTE_BASE/backend/pocketbase && docker compose up -d --build"

echo "==> Despliegue completado con éxito en https://mexicanitos.mx"
