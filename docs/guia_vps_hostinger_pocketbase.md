# Plan de Configuración — VPS Hostinger KVM 1 (Ubuntu 24.04) + Caddy existente + PocketBase en Docker

**Proyecto:** Tienda Mexicanitos (*Mexicanitos de Autor*)  
**VPS verificado:** `srv2173277` · Ubuntu 24.04 LTS · IPv4 `2.25.115.193` · 3.0 GB RAM disponibles · 42 GB disco libres  
**Servicios ya instalados en el VPS:** Docker `29.10.0`, Docker Compose `v5.8.0`, **Caddy** (puertos `80`/`443`)  
**Servicio existente (intocable):** `citas.sbhconsultoria.tech` → contenedor `fisio-webhook` en `127.0.0.1:8000`  
**Estrategia de ambientes:** Desarrollo en Mac (`localhost`, rama `dev`) · Producción en VPS (`mexicanitos.mx`, rama `main`)

---

## 1. Arquitectura definitiva en `srv2173277`

- **Recepcionista único (Caddy ya instalado en `/etc/caddy/Caddyfile`):**
  - `citas.sbhconsultoria.tech` → **intocable** (`127.0.0.1:8000`).
  - `mexicanitos.mx` → Tienda pública estática compilada (`/opt/mexicanitos/site`), HTTPS automático.
  - `www.mexicanitos.mx` → Redirección permanente a `https://mexicanitos.mx`, HTTPS automático.
  - `api.mexicanitos.mx` → Proxy hacia **PocketBase en Docker** (`127.0.0.1:8090`), HTTPS automático.
  - `admin.mexicanitos.mx` → Acceso al panel administrativo (`https://mexicanitos.mx/admin` o panel interno), HTTPS automático.
- **Contenedor Docker independiente (`/opt/mexicanitos/`):**
  - Servicio `mexicanitos-pocketbase` escuchando solo en `127.0.0.1:8090` (sin conflicto con `127.0.0.1:8000`).
  - Volúmenes persistentes: `pb_data/` (base de datos + fotos + backups diarios) y `pb_hooks/` (registro seguro de pedidos, folio único `MXT-YYYYMMDD-0001` e idempotencia anti-duplicados).

---

## 2. Checklist de actividades

### Bloque A — Acceso SSH y DNS
- [x] **A1.** Acceso SSH automatizado (`vps-mexicanitos`) verificado con éxito.
- [x] **A2.** Inspección de solo lectura completada (Docker, Compose, Caddy, puertos libres y recursos confirmados).
- [x] **A3. Actualizar DNS de `mexicanitos.mx` en Hostinger:** propagación verificada para `@`, `www`, `api` y `admin` → `2.25.115.193` (sin registros `AAAA` antiguos y correo `info@mexicanitos.mx` intacto).

### Bloque B — Construcción y pruebas de Fase 2 en Desarrollo (Mac)
- [x] **B1.** Crear carpeta `backend/pocketbase/` en el repositorio (`Dockerfile`, `docker-compose.yml`, migraciones de 15 colecciones con reglas de seguridad, semilla automática de 25 productos/148 variantes y hook `orders.pb.js` con folio real e idempotencia).
- [x] **B2.** Probar localmente en Mac (PocketBase `v0.40.6` + Tienda Mexicanitos en `dev`) todos los escenarios de pedido, validaciones, detección de cambio de precio, idempotencia y privacidad `403`.

### Bloque C — Despliegue en VPS (`mexicanitos.mx`) y respaldos
- [x] **C1.** Crear `/opt/mexicanitos/` en el VPS y levantar contenedor `mexicanitos-pocketbase` (`127.0.0.1:8090`, API `200 OK`).
- [x] **C2.** Agregar bloques de `mexicanitos.mx`, `www`, `api` y `admin` a `/etc/caddy/Caddyfile` (respaldo previo en `/etc/caddy/Caddyfile.bak.before_mexicanitos`, conservando intacto `citas.sbhconsultoria.tech`), validado y recargado con certificados HTTPS Let's Encrypt activos (`TLS 0`).
- [x] **C3.** Script de liberación rápida (`deploy/deploy.sh`) y versión `v1.1-fase2` en `main` de GitHub.
- [x] **C4.** Cuenta Superadmin de producción creada en el VPS y respaldos automáticos diarios activados en `https://admin.mexicanitos.mx` → Settings → Backups.
