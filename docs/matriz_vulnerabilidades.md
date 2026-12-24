# Diagnóstico y Matriz Viva de Vulnerabilidades — Tienda Mexicanitos

**Última actualización:** 23 de diciembre de 2026  
**Alcance auditado:** Frontend (`https://mexicanitos.mx`), Backend PocketBase (`https://api.mexicanitos.mx`), dependencias (`npm audit`) e infraestructura VPS (`srv2173277` · Ubuntu 24.04 + Docker + Caddy).

---

## 1. Controles de Seguridad Ya Verificados (Línea Base Sana)

| Control | Resultado de auditoría | Evidencia |
| :--- | :---: | :--- |
| Vulnerabilidades en paquetes npm | **OK (0 hallazgos)** | `npm audit`: `0` críticas, `0` altas, `0` medias, `0` bajas. |
| Firewall del VPS (UFW) | **OK (Activo)** | Política `deny incoming`; solo puertos `22`, `80` y `443` abiertos. |
| Protección anti fuerza bruta (`fail2ban`) y parches automáticos (`unattended-upgrades`) | **OK (Activos)** | Ambos servicios `active` en Ubuntu 24.04. |
| Privacidad de tablas en PocketBase | **OK (Bloqueado `403`)** | Las 8 colecciones privadas (`customers`, `orders`, `order_items`, `order_status_history`, `privacy_consents`, `payments`, `audit_logs`, `order_counters`) rechazan acceso público (`CdP-12`). |
| Prevención XSS y datos en navegador | **OK (Sin hallazgos)** | 0 usos de `dangerouslySetInnerHTML`, `innerHTML` o `eval`; 0 datos personales en `localStorage` (`CdP-02`). |
| Respaldos automáticos diarios | **OK (Funcionando)** | Primer respaldo generado automáticamente (`@auto_pb_backup_acme_20261223030000.zip`, 421 KB, 03:00 AM). |
| Aislamiento con `citas.sbhconsultoria.tech` | **OK (Separado)** | Contenedores y puertos locales independientes (`8000` vs `8090`) y certificados SSL separados. |

---

## 2. Matriz Viva de Vulnerabilidades y Remediación

> Esta matriz se actualizará cada vez que se mitigue o cierre un hallazgo, registrando fecha, evidencia de prueba y estado final.

| ID | Severidad | Capa / Categoría | Hallazgo y Evidencia Real | Riesgo de Negocio | Plan de Remediación | Estado | Verificación / Fecha cierre |
| :--- | :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| **VUL-01** | **ALTA** | Web / Cabeceras HTTP (Caddy) | `https://mexicanitos.mx/` no envía cabeceras `Strict-Transport-Security` (HSTS), `Content-Security-Policy` (CSP), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` ni `Permissions-Policy`. | Posible clickjacking (incrustar la tienda en un iframe malicioso), downgrade en primera conexión o carga de scripts no autorizados. | Agregar bloque `header` de seguridad en `deploy/Caddyfile.mexicanitos` y `/etc/caddy/Caddyfile` para `mexicanitos.mx` y `api.mexicanitos.mx` (sin afectar `citas.sbhconsultoria.tech`). | **Abierta** | Pendiente (`curl -sSI` + pruebas Playwright) |
| **VUL-02** | **ALTA** | API / CORS y Rate Limiting | 1) PocketBase arranca sin restricción `--origins`, permitiendo peticiones CORS desde cualquier dominio externo (`*`).<br>2) `orders.pb.js` usa `e.realIP()` detrás de Caddy: sin declarar `X-Forwarded-For` en PocketBase, todos los usuarios reales pueden verse como `127.0.0.1` y disparar falsos bloqueos `429` (o facilitar evasión). | Abuso de bots desde sitios de terceros contra `/api/mexicanitos/orders` o bloqueo accidental de clientes legítimos cuando haya tráfico simultáneo. | 1) Restringir `--origins=https://mexicanitos.mx` en `docker-compose.yml` de producción.<br>2) Configurar `trustedProxy` / lectura validada de `X-Forwarded-For` desde Caddy en `orders.pb.js` y agregar límite adicional por número celular normalizado. | **Abierta** | Pendiente (prueba `curl` con `Origin` externo + prueba de IP real) |
| **VUL-03** | **ALTA** | VPS / Acceso SSH | `/etc/ssh/sshd_config` tiene `PermitRootLogin yes` y `/etc/ssh/sshd_config.d/50-cloud-init.conf` tiene `PasswordAuthentication yes` (en OpenSSH gana la primera coincidencia, anulando `60-cloudimg-settings.conf`). | Intentos constantes de fuerza bruta por contraseña contra el usuario `root` en el puerto `22`. | Crear `/etc/ssh/sshd_config.d/01-hardening.conf` con `PasswordAuthentication no` y `PermitRootLogin prohibit-password` (solo llave SSH; validar antes con `sshd -t` y confirmar acceso con `ssh vps-mexicanitos` antes de cerrar sesión). | **Abierta** | Pendiente (`sshd -T` + prueba SSH por llave) |
| **VUL-04** | **MEDIA** | Contenedor Docker | `mexicanitos-pocketbase` corre internamente como `uid=0(root)` dentro del contenedor (`docker exec mexicanitos-pocketbase id`). | Principio de mínimo privilegio incumplido: ante una vulnerabilidad en el binario, el atacante tendría privilegios de `root` dentro del contenedor. | Ejecutar PocketBase como usuario sin privilegios (`uid 1000`) en `backend/pocketbase/Dockerfile`, añadir `security_opt: ["no-new-privileges:true"]` en `docker-compose.yml` y ajustar propiedad de `pb_data`. | **Abierta** | Pendiente (`docker exec ... id` debe mostrar `uid=1000`) |
| **VUL-05** | **MEDIA** | Exposición de Panel Interno | `https://admin.mexicanitos.mx` y `https://api.mexicanitos.mx/_/` son accesibles desde internet sin cabecera `X-Robots-Tag: noindex, nofollow` (aunque requieren autenticación de superusuario). | Indexación accidental de rutas internas en buscadores y superficie expuesta para intentos de login. | Agregar `header X-Robots-Tag "noindex, nofollow"` en `api.mexicanitos.mx` y `admin.mexicanitos.mx` en Caddy; en Fase 3 evaluar restringir `/_/` a túnel SSH una vez operando el Panel Admin propio. | **Abierta** | Pendiente (`curl -sSI https://api.mexicanitos.mx/_/`) |
| **VUL-06** | **MEDIA** | Continuidad / Respaldos y Estabilidad | 1) Los respaldos automáticos diarios de PocketBase se guardan en el mismo disco del VPS (sin copia externa *off-site*).<br>2) El VPS tiene `0B` de memoria Swap (`swapon --show` vacío). | Pérdida de historial si fallara el disco del VPS; riesgo de que Ubuntu cierre contenedores (`OOM killer`) ante un pico inusual de memoria. | 1) Crear archivo Swap de `2 GB` en el VPS.<br>2) Configurar respaldo externo automático (ej. Cloudflare R2 capa gratuita 10 GB directo en PocketBase → Settings → Backups → S3, o descarga cifrada programada a Google Drive). | **Abierta** | Pendiente (`free -h` con Swap 2 GB + backup off-site verificado) |
| **VUL-07** | **BAJA** | Privacidad / Cumplimiento LFPDPPP | Aviso de privacidad y Términos siguen en estado `v1.0-borrador`; aún no se define política formal de retención de datos ni flujo operativo ARCO en el panel administrativo. | Riesgo regulatorio menor antes de escalar campañas de marketing en México. | Revisión y aprobación final de textos por el propietario y habilitar edición/versión + baja/anonimización ARCO en Fase 3. | **Abierta** | Pendiente (aprobación propietario + Fase 3) |

---

## 3. Plan de Remediación Recomendado (por prioridad)

### Prioridad 1 — Endurecimiento inmediato (~30 min, cero riesgo al negocio)
- **VUL-01:** Cabeceras HTTP de seguridad (HSTS, CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy) en Caddy.
- **VUL-02:** Restringir CORS de PocketBase a `https://mexicanitos.mx` + arreglar IP real detrás de Caddy en el rate limiter de `orders.pb.js`.
- **VUL-03:** Deshabilitar login SSH por contraseña (`01-hardening.conf`, solo llave SSH verificada).
- **VUL-05:** Agregar `X-Robots-Tag: noindex, nofollow` en `api` y `admin`.

### Prioridad 2 — Endurecimiento de infraestructura (~25 min)
- **VUL-04:** Correr el contenedor `mexicanitos-pocketbase` como usuario no-root (`uid 1000`) + `no-new-privileges`.
- **VUL-06:** Habilitar Swap de `2 GB` en el VPS y configurar copia externa (*off-site*) de respaldos diarios.

### Prioridad 3 — Cumplimiento y gobierno (con Fase 3)
- **VUL-07:** Aprobación final del Aviso de Privacidad y Términos + herramientas de atención ARCO en el Panel Administrativo.

---

## 4. Bitácora de Actualizaciones de la Matriz

| Fecha | ID(s) | Cambio de estado | Detalle / Evidencia |
| :--- | :--- | :--- | :--- |
| 2026-12-23 | VUL-01 a VUL-07 | `Abierta` (Diagnóstico inicial) | Primera auditoría completa de código, `npm audit`, cabeceras HTTPS y VPS `srv2173277`. |
