# Diagnóstico y Matriz Viva de Vulnerabilidades — Tienda Mexicanitos

**Última actualización:** 23 de diciembre de 2026 (cierre Sprint de Endurecimiento `v1.1.1-hardening`)  
**Alcance auditado:** Frontend (`https://mexicanitos.mx`), Backend PocketBase (`https://api.mexicanitos.mx`), dependencias (`npm audit`) e infraestructura VPS (`srv2173277` · Ubuntu 24.04 + Docker + Caddy).

---

## 1. Controles de Seguridad Ya Verificados (Línea Base Sana)

| Control | Resultado de auditoría | Evidencia |
| :--- | :---: | :--- |
| Vulnerabilidades en paquetes npm | **OK (0 hallazgos)** | `npm audit`: `0` críticas, `0` altas, `0` medias, `0` bajas. |
| Firewall del VPS (UFW) | **OK (Activo)** | Política `deny incoming`; solo puertos `22`, `80` y `443` abiertos. |
| Protección anti fuerza bruta (`fail2ban`) y parches automáticos (`unattended-upgrades`) | **OK (Activos)** | Ambos servicios `active` en Ubuntu 24.04. |
| Privacidad de tablas en PocketBase | **OK (Bloqueado `403`)** | Las 8 colecciones privadas (`customers`, `orders`, `order_items`, `order_status_history`, `privacy_consents`, `payments`, `audit_logs`, `order_counters`) rechazan acceso público (`CdP-12` y producción `403`). |
| Prevención XSS y datos en navegador | **OK (Sin hallazgos)** | 0 usos de `dangerouslySetInnerHTML`, `innerHTML` o `eval`; 0 datos personales en `localStorage` (`CdP-02`). |
| Respaldos automáticos diarios | **OK (Funcionando)** | Primer respaldo generado automáticamente (`@auto_pb_backup_acme_20261223030000.zip`, 421 KB, 03:00 AM). |
| Aislamiento con `citas.sbhconsultoria.tech` | **OK (Separado e intacto)** | Contenedores independientes (`fisio-webhook` Up 5 weeks healthy vs `mexicanitos-pocketbase` healthy) y certificados SSL separados. |

---

## 2. Matriz Viva de Vulnerabilidades y Remediación

> Esta matriz se actualiza cada vez que se mitiga o cierre un hallazgo, registrando fecha, evidencia real de verificación y estado final.

| ID | Severidad | Capa / Categoría | Hallazgo y Evidencia Inicial | Riesgo de Negocio | Remediación Aplicada / Plan | Estado | Verificación / Fecha cierre |
| :--- | :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| **VUL-01** | **ALTA** | Web / Cabeceras HTTP (Caddy) | `https://mexicanitos.mx/` no enviaba cabeceras `HSTS`, `CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` ni `Permissions-Policy`. | Clickjacking, downgrade en primera conexión o carga de scripts no autorizados. | Agregado bloque `header` completo (`HSTS`, `CSP`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `-Server`) en `deploy/Caddyfile.mexicanitos` y `/etc/caddy/Caddyfile`. | **Cerrada** | **2026-12-23** · `curl -sSI https://mexicanitos.mx/` confirmó todas las cabeceras y Chromium en vivo reportó `0` errores CSP. |
| **VUL-02** | **ALTA** | API / CORS y Rate Limiting | 1) PocketBase permitía CORS desde cualquier origen (`*`).<br>2) `orders.pb.js` solo leía `realIP()` detrás de Caddy sin `X-Forwarded-For` ni límite por celular. | Abuso desde sitios de terceros contra `/api/mexicanitos/orders` o falsos bloqueos `429` entre clientes reales. | 1) `--origins=https://mexicanitos.mx` en `Dockerfile`.<br>2) `resolveClientIp()` en `orders.pb.js` lee `X-Forwarded-For` detrás de proxy + límite adicional por celular normalizado (`15/10min`). | **Cerrada** | **2026-12-23** · `curl -H "Origin: https://evil.example"` sin `ACA-Origin`; `Origin: https://mexicanitos.mx` autorizado; Playwright `13/13` aprobados. |
| **VUL-03** | **ALTA** | VPS / Acceso SSH | `50-cloud-init.conf` tenía `PasswordAuthentication yes` y `sshd_config` tenía `PermitRootLogin yes`. | Intentos constantes de fuerza bruta por contraseña contra `root` en puerto `22`. | Creado `/etc/ssh/sshd_config.d/01-hardening.conf` con `PasswordAuthentication no`, `KbdInteractiveAuthentication no` y `PermitRootLogin prohibit-password`; validado con `sshd -t` y recargado `ssh`. | **Cerrada** | **2026-12-23** · `sshd -T` confirmó `passwordauthentication no` y `permitrootlogin without-password`; acceso con llave `ssh -o BatchMode=yes vps-mexicanitos` verificado. |
| **VUL-04** | **MEDIA** | Contenedor Docker | `mexicanitos-pocketbase` corría internamente como `uid=0(root)`. | Incumplimiento de mínimo privilegio dentro del contenedor. | Creado usuario `pocketbase` (`uid 1000:1000`) en `Dockerfile`, `user: "1000:1000"` y `no-new-privileges:true` en `docker-compose.yml`, y `chown -R 1000:1000 pb_data`. | **Cerrada** | **2026-12-23** · `docker exec mexicanitos-pocketbase id` devolvió `uid=1000(pocketbase) gid=1000(pocketbase)` y estado `(healthy)`. |
| **VUL-05** | **MEDIA** | Exposición de Panel Interno | `admin.mexicanitos.mx` y `api.mexicanitos.mx/_/` no enviaban `X-Robots-Tag: noindex, nofollow`. | Indexación accidental de rutas administrativas en buscadores. | Agregado `X-Robots-Tag: noindex, nofollow`, `HSTS` y `-Server` en `api.mexicanitos.mx` y `admin.mexicanitos.mx` en Caddy. | **Cerrada** | **2026-12-23** · `curl -sSI https://api.mexicanitos.mx/api/health` y `https://admin.mexicanitos.mx/` confirmaron `x-robots-tag: noindex, nofollow`. |
| **VUL-06** | **MEDIA** | Continuidad / Respaldos y Estabilidad | 1) Respaldos automáticos diarios viven solo en el disco local del VPS (sin copia *off-site*).<br>2) El VPS tenía `0B` de memoria Swap. | Pérdida ante fallo de disco del VPS; riesgo de cierre por memoria (`OOM killer`). | 1) **Hecho:** Creado `/swapfile` de `2 GB` persistente en `/etc/fstab`.<br>2) **Pendiente:** Configurar copia externa automática (Cloudflare R2 capa gratuita S3 o respaldo cifrado a Google Drive). | **Mitigada parcialmente** | **2026-12-23** · `free -h` confirmó `Swap: 2.0Gi` activo. Falta activar destino *off-site* al elegir proveedor. |
| **VUL-07** | **BAJA** | Privacidad / Cumplimiento LFPDPPP | Aviso de privacidad y Términos en borrador; faltaba flujo operativo ARCO y editor de versiones legales. | Riesgo regulatorio menor antes de escalar campañas de marketing en México. | **Hecho en Fase 3 (`dev`):** módulo ARCO (Acceso JSON, Rectificación, Cancelación/Anonimización) solo para `Administrador` en `/admin/clientes` + editor de versiones y aprobación legal en `/admin/configuracion`. **Pendiente:** revisión y aprobación final de textos por el propietario. | **Mitigada parcialmente** | **2026-12-26** · Flujo técnico ARCO + editor legal validados en Playwright (`CdP-A05`). Pendiente aprobación legal de textos por propietario. |

---

## 3. Resumen de Avance por Prioridad

- **Prioridad 1 (Alta — `VUL-01`, `VUL-02`, `VUL-03`, `VUL-05`):** **4/4 Cerradas** en `v1.1.1-hardening`.
- **Prioridad 2 (Media — `VUL-04`, `VUL-06`):** **1 Cerrada (`VUL-04`)** + **1 Mitigada parcialmente (`VUL-06` — Swap 2 GB activo; falta respaldo *off-site*)**.
- **Prioridad 3 (Baja — `VUL-07`):** Planificada con Fase 3 y revisión legal de textos.

---

## 4. Bitácora de Actualizaciones de la Matriz

| Fecha | ID(s) | Cambio de estado | Detalle / Evidencia |
| :--- | :--- | :--- | :--- |
| 2026-12-23 | VUL-01 a VUL-07 | `Abierta` (Diagnóstico inicial) | Primera auditoría completa de código, `npm audit`, cabeceras HTTPS y VPS `srv2173277`. |
| 2026-12-23 | VUL-01, VUL-02, VUL-03, VUL-04, VUL-05 | `Cerrada` | Despliegue `v1.1.1-hardening`: cabeceras Caddy + CSP verificadas, CORS restringido a `mexicanitos.mx` + rate limit por IP real/teléfono, SSH solo por llave (`sshd -T`), contenedor `uid=1000(pocketbase)` y `noindex` en `api`/`admin`. |
| 2026-12-23 | VUL-06 | `Mitigada parcialmente` | Swap `2.0Gi` habilitada y persistente en `/etc/fstab` en VPS; queda pendiente conectar almacenamiento externo (*off-site*) para copia fuera del servidor. |
| 2026-12-26 | VUL-07 | `Mitigada parcialmente` | Fase 3 en rama `dev`: módulo ARCO (Acceso JSON, Rectificación, Cancelación/Anonimización, solo `Administrador`) en `/admin/clientes` + editor de versiones legales en `/admin/configuracion`. Pendiente aprobación final de textos por el propietario. |
| 2026-12-26 | Regla Transversal | `Aplicada y verificada` | `vite.config.ts` con `sourcemap: false`, `minify: 'esbuild'`, `drop: ['console', 'debugger']` y `legalComments: 'none'`; Caddy bloquea con `404` rutas sensibles (`/.env*`, `/.git*`, `/pb_data*`, `/docker-compose*`, `*.map`, `*.md`) y envía `X-Robots-Tag: noindex, nofollow` en `/admin` y `/admin/*`. |
