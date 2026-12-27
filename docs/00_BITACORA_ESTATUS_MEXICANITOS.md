# Bitácora Viva de Estatus — Tienda Mexicanitos (Sincronización Luke ↔ Zoe)

**Última actualización:** 26 de diciembre de 2026 (23:10 CDMX — Release `v1.2.0-fase3` en Producción)  
**Responsable de actualización:** Luke (Antigravity — Ejecución técnica, QA Playwright y Despliegue)  
**Contraparte de producto:** Zoe (Gemini AI — Plan Maestro, Backlog y Diseño de Casos de Uso)  
**Propietario / Product Owner:** Salvador Beltrán  

---

## 1. Foto Rápida del Proyecto (Estado Real)

| Entorno | Rama Git | Versión / Commit | Estado | URLs activas |
| :--- | :---: | :--- | :---: | :--- |
| **Producción (VPS Hostinger)** | `main` | **`v1.2.0-fase3`** (`f4d9817`) | **En vivo y verificado** | Tienda: `https://mexicanitos.mx`<br>Panel Admin: `https://mexicanitos.mx/admin` *(atajo: `https://admin.mexicanitos.mx`)*<br>API: `https://api.mexicanitos.mx`<br>Consola técnica PB: `https://api.mexicanitos.mx/_/` |
| **Desarrollo (Mac local + GitHub)** | `dev` | Sincronizada con `v1.2.0-fase3` | **Lista para nuevos Casos de Uso / Fase 4** | Tienda local: `http://localhost:5173`<br>Admin local: `http://localhost:5173/admin` |

- **Repositorio privado GitHub:** `https://github.com/salvaBH/tienda_botanas.git`
- **Infraestructura VPS:** Hostinger KVM 1 (`srv2173277`, Ubuntu 24.04 LTS, 1 vCPU, 4 GB RAM + 2 GB Swap, hora `America/Mexico_City`), **Docker + PocketBase v0.40.6 + Caddy HTTPS automático**.
- **Regla crítica de convivencia:** En el mismo VPS opera **`citas.sbhconsultoria.tech`** (`fisio-webhook`, puerto `127.0.0.1:8000`). **Nunca se modifica ni reinicia** al trabajar en Mexicanitos.

---

## 2. Arquitectura Vigente (Decisiones Tomadas)

- **Frontend:** React 19 + TypeScript + Tailwind CSS v4 + Vite 6 + React Router 7 (Mobile First, división de código por ruta `React.lazy`, paleta `#101010`, `#1A1A1A`, `#C6A66B`, `#F5EFE3`, tipografías `Playfair Display` + `Montserrat`).
- **Backend / Base de datos:** **PocketBase v0.40.6** en Docker (se eligió en lugar de Supabase para costo cero y control total en el VPS).
  - **16 colecciones activas:** `categories`, `products`, `product_variants`, `product_images`, `store_settings`, `customers`, `order_counters`, `orders`, `order_items`, `order_status_history`, `privacy_consents`, `payments`, `inventory_movements`, `notifications`, `audit_logs` y `admin_users` (agregada en Fase 3).
  - **Seguridad:** 8 colecciones privadas con bloqueo estricto `403` público; API pública segura (`/api/mexicanitos/catalog`, `/api/mexicanitos/orders`) y 20 endpoints privados del Panel Admin (`/api/mexicanitos/admin/*`) con control de roles en servidor (`Administrador` vs `Operador`).
- **Decisión de subdominio Admin (Opción 1.A):**
  - El Panel Administrativo vive dentro de la misma app en **`https://mexicanitos.mx/admin`** (cargado bajo demanda sin afectar la velocidad de la tienda pública).
  - **`https://admin.mexicanitos.mx`** funcionará como atajo/redirección hacia **`https://mexicanitos.mx/admin`** al liberar `v1.2.0-fase3`, dejando la consola técnica de PocketBase en **`https://api.mexicanitos.mx/_/`**.
- **Datos oficiales validados:**
  - Teléfono / WhatsApp: **`55-6532-1911`** (`+525565321911`)
  - Correos: `info@mexicanitos.mx` (principal) y `hola.mexicanitos@outlook.com` (alternativo)
  - Instagram: `@mexicanitos.deautor`
  - Catálogo oficial activo: **6 categorías, 25 productos, 148 variantes** en centavos exactos MXN, **100% con fotos WebP** (-86.7% de peso).

---

## 3. Avance por Fase

### Fase 1 — Tienda Pública (`v1.0-fase1`) — **COMPLETADA EN PRODUCCIÓN**
- Rutas activas: `/`, `/catalogo`, `/categoria/:slug`, `/producto/:slug`, `/lista-precios` (imprimible), `/carrito`, `/pedido`, `/confirmacion`, `/nosotros`, `/contacto`, `/aviso-privacidad`, `/terminos`.
- Efecto visual de nieve de temporada (micro-copos + copos cristalinos 6 puntas + acumulado orgánico asimétrico al pie de página) controlable en vivo desde `store_settings` (`snow` / `none`).

### Fase 2 — Pedidos y Persistencia (`v1.1-fase2`) — **COMPLETADA EN PRODUCCIÓN**
- Captura de pedido sin pasarela de pagos en modo **Cliente** o **Vendedor** (nombre, celular 10 dígitos MX, correo opcional, comentarios).
- Folio atómico diario (`MXT-YYYYMMDD-0001`), validación de precios/disponibilidad en servidor (`409`), protección anti-duplicados (idempotencia) y envío a WhatsApp.
- Respaldos automáticos diarios en PocketBase a las 03:00 AM.

### Fase 2.5 — Endurecimiento de Seguridad y Deuda Técnica Ola 1 (`v1.1.1-hardening`) — **COMPLETADA EN PRODUCCIÓN**
- **Seguridad cerrada (`VUL-01` a `VUL-05` + Regla Transversal de Código):** cabeceras HTTP en Caddy (`HSTS`, `CSP`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`), bloqueo `404` a archivos sensibles (`/.env*`, `/.git*`, `/pb_data*`, `/docker-compose*`, `*.map`, `*.md`), `X-Robots-Tag: noindex, nofollow` en `api`, `admin` y `/admin/*`, build limpio en Vite (`sourcemap: false`, minificación `esbuild`, `drop: ['console', 'debugger']`, `legalComments: 'none'`), CORS estricto a `https://mexicanitos.mx`, rate limiting por IP real y celular, SSH solo por llave (`01-hardening.conf`), contenedor Docker no-root (`uid 1000` + `no-new-privileges`) y Swap de `2 GB` en el VPS.
- **Deuda técnica Ola 1 cerrada (`DT-01`, `DT-03`, `DT-04`, `DT-05`):** `store_settings` en vivo, división de código por ruta, `deploy.sh` con candados de rama `main` + hora CDMX en VPS, `robots.txt`, `sitemap.xml` y títulos `<title>` dinámicos.

### Fase 3 — Panel Administrativo (`/admin`) — **COMPLETADA EN PRODUCCIÓN (`v1.2.0-fase3`)**
- **8 rutas `/admin/*` aisladas y con `noindex, nofollow` + indicador `Entorno: Desarrollo / Producción`:**
  1. `/admin/login` — Acceso seguro (soporta `_superusers` y `admin_users`; cero registro público).
  2. `/admin/dashboard` — Indicadores reales con filtros por fecha/estado (separando pedidos solicitados, entregados y pagos informativos).
  3. `/admin/pedidos` — Búsqueda, filtros, ciclo de vida controlado de **7 estados** con motivo obligatorio al cancelar, pagos informativos, ajustes auditados (cantidades, descuento, envío), notas internas privadas, WhatsApp, impresión, historial (`order_status_history`) y exportación CSV (solo `Administrador`).
  4. `/admin/productos` — CRUD de productos/variantes, etiqueta `DESTACADO DE LA SEMANA`, **subida nativa de fotos a PocketBase Storage (`DT-02`)**, borradores precargados (`DT-07`), archivado seguro, exportación e importación CSV con vista previa.
  5. `/admin/categorias` — CRUD de categorías, orden, activación y subida nativa de imagen.
  6. `/admin/clientes` — Directorio privado por celular normalizado, historial, notas internas y **Módulo ARCO (`VUL-07`: Acceso JSON, Rectificación y Anonimización — solo `Administrador`)**.
  7. `/admin/reportes` — Gráficas y tablas reales por categoría, producto, estado y cobros pendientes (excluyendo cancelados).
  8. `/admin/configuracion` *(Solo `Administrador`)* — Edición en vivo de contacto, nieve de temporada, textos del Hero, **Modo Mantenimiento** (sin bloquear `/admin`), versiones/aprobación de Aviso de Privacidad y Términos, gestión de equipo (`Administrador`/`Operador`) y bitácora de auditoría.
- **Validación QA (`DT-06`):** **21 / 21 pruebas Playwright aprobadas** (`npm run test:e2e:isolated` en base efímera aislada `/tmp`, 8 pruebas nuevas de Fase 3 + 13 de regresión tienda pública).

---

## 4. Pendientes Abiertos (Backlog Actual)

| ID | Tema | Estado | Siguiente paso |
| :--- | :--- | :--- | :--- |
| **DT-07** | *Caja Especial (4 frascos)*, *Dulces de Dátil y Nuez*, *Palomitas Gourmet* | Borradores ocultos ya en producción con fotos WebP | Salvador define precios oficiales y activa publicación en `https://admin.mexicanitos.mx` |
| **VUL-06 (parte 2)** | Copia externa (*off-site*) de respaldos diarios | Swap 2 GB cerrado; falta destino externo | Elegir proveedor (recomendado: Cloudflare R2 capa gratuita 10 GB directo en PocketBase) |
| **VUL-07 (legal)** | Aprobación formal de Aviso de Privacidad y Términos | Editor y flujo ARCO listos en `dev` | Revisión legal de textos por Salvador y activar check de "Aprobado" en `/admin/configuracion` |
| **Fase 4 / Nuevos CU** | Integraciones (correos transaccionales, inventario avanzado, PWA) y nuevos casos de uso | Por diseñar | Diseñar casos de uso con Zoe en `120-Status_Antigravity/01_Prompts_Casos_de_Uso/` |

---

## 5. Convención de Trabajo Zoe ↔ Luke (para nuevos Casos de Uso)

- **Carpeta compartida en Google Drive:** `Mi unidad / Mexicanitos / 120-Status_Antigravity/`
  - `00_BITACORA_ESTATUS_MEXICANITOS.md` → **Actualizado únicamente por Luke** al cerrar cada fase o sprint.
  - `01_Prompts_Casos_de_Uso/` → **Aquí se guardan los nuevos prompts/especificaciones de Casos de Uso diseñados con Zoe** (`CU-01_nombre.md`, `CU-02_nombre.md`, ...).
- **Plantilla recomendada para cada archivo `CU-XX_*.md` que redacte Zoe:**
  1. **ID y Título del Caso de Uso** (ej. `CU-01 — Notificación por correo al recibir pedido`).
  2. **Objetivo de negocio y prioridad** (`Must` / `Should` / `Could`).
  3. **Actores y permisos** (`Cliente`, `Vendedor`, `Operador`, `Administrador`).
  4. **Flujo principal y reglas de negocio** (qué debe pasar paso a paso y qué NO debe permitirse).
  5. **Impacto esperado en datos / UI** (si requiere campos nuevos en PocketBase, pantalla nueva o ajuste en pantalla existente; respetando arquitectura **PocketBase v0.40.6 + React + VPS Hostinger**, nunca Supabase).
  6. **Criterios de aceptación (para pruebas Playwright)** (3 a 6 puntos verificables).
  7. **Restricciones de gobernanza** (rama `dev`, pruebas en `npm run test:e2e:isolated`, sin desplegar a `main`/VPS sin aprobación de Salvador).
