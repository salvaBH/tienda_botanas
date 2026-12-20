# Plan de Configuración — VPS Hostinger KVM 1 (Ubuntu) + PocketBase

**Proyecto:** Tienda Mexicanitos (*Mexicanitos de Autor*)  
**Infraestructura:** Hostinger KVM 1 (Ubuntu) · Dominio `mexicanitos.mx` · GitHub · PocketBase

---

## 1. Opciones de instalación en tu VPS (Comparativa para decidir)

Tu VPS **Hostinger KVM 1** (Ubuntu) tiene recursos sobrados para correr la tienda pública y PocketBase al mismo tiempo sin pagar mensualidades extra. Hay 3 formas de montarlo:

| Opción | Qué es en palabras simples | Pros | Contras | Recomendación |
| :--- | :--- | :--- | :--- | :--- |
| **A. Docker Compose + Caddy** | Empaqueta PocketBase y el servidor web en "cajas" ordenadas que se prenden/apagan con un solo comando; **Caddy** saca y renueva el candado verde (HTTPS) solo. | Muy ordenado, fácil de actualizar, fácil de migrar, SSL 100% automático, todo queda guardado en GitHub. | Requiere instalar Docker una sola vez (5 min). | **Recomendada (mejor balance orden / esfuerzo / costo)** |
| **B. Binario directo + Caddy (`systemd`)** | PocketBase es un solo archivo ejecutable muy ligero que corre directo sobre Ubuntu sin Docker. | Consume el mínimo absoluto de memoria RAM. | Actualizaciones y cambios de configuración son un poco más manuales. | Buena alternativa si prefieres cero contenedores. |
| **C. Panel tipo Coolify / Dokploy** | Instala un panel web en tu VPS para desplegar desde GitHub con botones (como un "mini Vercel"). | Muy cómodo si planeas hospedar 4 o 5 proyectos distintos en el mismo VPS. | Consume más memoria RAM base en un KVM 1 y agrega una capa extra que mantener. | Solo si vas a usar este VPS para varios proyectos además de Mexicanitos. |

---

## 2. Arquitectura objetivo en `mexicanitos.mx`

- **`https://mexicanitos.mx`** (y `www.mexicanitos.mx`) → Tienda pública de *Tienda Mexicanitos* (archivos estáticos súper rápidos servidos por Caddy).
- **`https://api.mexicanitos.mx`** → Servidor **PocketBase** (base de datos, fotos de productos, API de pedidos y panel interno de datos en `/_/`).
- **Seguridad:** Todo viaja cifrado con HTTPS (certificado Let's Encrypt gratis y autorrenovable). El firewall del servidor solo deja abiertas las puertas indispensables (web segura y acceso administrativo SSH).

---

## 3. Lista de actividades paso a paso (Checklist de ejecución)

### Fase A — Preparación de accesos y dominio (15 min)
- [ ] **A1. Verificar datos del VPS en Hostinger (hPanel):** obtener la IP pública del servidor, confirmar versión de Ubuntu (24.04 LTS o 22.04 LTS) y probar acceso por SSH desde la Terminal de tu Mac (o desde la consola web de Hostinger).
- [ ] **A2. Configurar registros DNS de `mexicanitos.mx`:** en el panel donde administras tu dominio, crear 3 registros tipo `A` apuntando a la IP pública de tu VPS:
  - `@` (`mexicanitos.mx`) → `IP_DE_TU_VPS`
  - `www` (`www.mexicanitos.mx`) → `IP_DE_TU_VPS`
  - `api` (`api.mexicanitos.mx`) → `IP_DE_TU_VPS`
- [ ] **A3. Crear repositorio privado en GitHub** para resguardar el código de `portal_botanas` y los archivos de configuración del servidor (sin subir contraseñas).

### Fase B — Seguridad base de Ubuntu (15 min)
- [ ] **B1. Actualizar el sistema operativo** (`apt update && apt upgrade`) para tener todos los parches de seguridad al día.
- [ ] **B2. Crear un usuario operativo** (para no trabajar siempre como `root`) y configurar acceso con **llave SSH** desde tu Mac (más seguro y sin escribir contraseña cada vez).
- [ ] **B3. Activar el Firewall (UFW):** bloquear todo por defecto y abrir únicamente:
  - Puerto `22` (SSH para administración)
  - Puerto `80` (HTTP, solo para redirigir a HTTPS y validar certificados)
  - Puerto `443` (HTTPS, tráfico seguro de tu tienda y API)
- [ ] **B4. Configurar zona horaria del servidor** a `America/Mexico_City` (para que fechas, respaldos y folios coincidan con hora de México).

### Fase C — Instalación de Docker y estructura del servidor (10 min)
- [ ] **C1. Instalar Docker Engine y Docker Compose** desde el repositorio oficial de Docker en Ubuntu.
- [ ] **C2. Crear carpeta de operación** en el VPS (ej. `/opt/mexicanitos/`) con subcarpetas limpias:
  - `pb_data/` (base de datos y fotos — **lo que se respalda diariamente**)
  - `pb_hooks/` (lógica de servidor: generación de folio único `MXT-YYYYMMDD-0001`, validación de precios e idempotencia anti-duplicados)
  - `site/` (la aplicación web compilada de Tienda Mexicanitos)
  - `Caddyfile` y `docker-compose.yml`

### Fase D — Configuración de PocketBase y HTTPS (20 min)
- [ ] **D1. Levantar los servicios** (`PocketBase` + `Caddy`) con `docker compose up -d`.
- [ ] **D2. Verificar certificados HTTPS automáticos:** confirmar que `https://mexicanitos.mx` y `https://api.mexicanitos.mx/_/` abren con candado verde sin advertencias.
- [ ] **D3. Crear la cuenta Superadmin inicial de PocketBase** con contraseña robusta (guardada en gestor de contraseñas).
- [ ] **D4. Importar el modelo de datos de Tienda Mexicanitos** (las colecciones: `categories`, `products`, `product_variants`, `customers`, `orders`, `order_items`, `order_status_history`, `payments`, `store_settings`, `privacy_consents`, `audit_logs`, etc.).
- [ ] **D5. Configurar reglas de seguridad (API Rules):**
  - Público: solo lectura de categorías/productos/variantes activas y configuración pública; creación de pedidos únicamente vía endpoint seguro de servidor.
  - Privado: bloquear cualquier lectura pública de `customers`, `orders`, `payments`, `privacy_consents` y `audit_logs`.
- [ ] **D6. Cargar el catálogo oficial inicial** (los 25 productos, precios reales y fotografías oficiales) en PocketBase.

### Fase E — Respaldos automáticos (Backups) (10 min)
- [ ] **E1. Activar respaldos automáticos diarios de PocketBase** (desde Settings → Backups en el panel de PocketBase, con retención ej. 14 días).
- [ ] **E2. Configurar copia externa fuera del VPS (recomendado):** respaldo automático a almacenamiento compatible con S3 (ej. Cloudflare R2 gratuito hasta 10 GB) o descarga programada a tu carpeta de Google Drive para que, si algo pasara con el VPS, nunca pierdas pedidos ni clientes.

### Fase F — Conexión Fase 2 y salida en vivo (20 min)
- [ ] **F1. Conectar el frontend de Tienda Mexicanitos a `https://api.mexicanitos.mx`** cambiando únicamente nuestra capa puente (`services/`) y agregando el endpoint seguro de pedidos con folio real e idempotencia.
- [ ] **F2. Publicar la compilación (`dist/`) en el VPS** y verificar en computadora y celular.
- [ ] **F3. Ejecutar pruebas obligatorias de Fase 2:** pedido con 1 producto, múltiples variantes, sin correo, celular inválido, doble clic en Confirmar pedido, y verificación de que nadie externo pueda consultar clientes ni pedidos ajenos.

---

## 4. División del trabajo (Cómo lo haremos juntos)
- **Luke prepara todo lo técnico:** `docker-compose.yml`, `Caddyfile`, hooks de servidor en PocketBase (validación de precios, folio único e idempotencia), esquema de colecciones, script de carga inicial del catálogo y los comandos exactos listos para copiar y pegar.
- **Tú mantienes el control de accesos y decisiones:** acceso a Hostinger hPanel, DNS de `mexicanitos.mx`, creación de contraseñas seguras y validación de cada paso conmigo en pantalla.
