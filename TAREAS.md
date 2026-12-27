# Tablero de Tareas — Tienda Mexicanitos (`portal_botanas`)

**Marca:** Mexicanitos de Autor · **Aplicación:** Tienda Mexicanitos  
**Documento maestro:** `docs/gemini/01_Tienda_Mexicanitos_Mega_Prompt.md`  
**Alcance inicial:** `docs/gemini/02_Tienda_Mexicanitos_Prompt_Inicial.md` (Fase 1 — Tienda pública, sin pasarela de pagos ni costos externos)

---

## 0. Descubrimiento e Insumos (Listo / Pendientes por validar)
- [x] Explorar carpeta *Mexicanitos* en Google Drive
- [x] Importar documentos de planeación (`01_Tienda_Mexicanitos_Mega_Prompt.md`, `02_Tienda_Mexicanitos_Prompt_Inicial.md`) a `docs/gemini/`
- [x] Importar lista oficial de precios (`Mexicanitos_Lista_de_precios_15_nov.pdf`) e inventario (`Mexicanitos_Inventario_26-12-15.csv`)
- [x] Importar logotipo oficial (`assets/Mexicanitos_logo.png`)
- [x] Descargar fotografías oficiales de productos (`090-Fotos` y `fotos/FOTOS LISTAS`) a `assets/productos/` (**25 de 25 productos oficiales cubiertos — 100%** + fotos de estudio + Caja Especial + Dulces de Dátil y Nuez + Palomitas)
- [x] Documentar modelo oficial de Lista de Precios (`docs/gemini/Lista_Precios_100gr.jpeg` y `docs/modelo_lista_precios.md`) y crear vista imprimible `/lista-precios`
- [ ] **Validar decisiones de negocio antes de publicar:**
  - [x] Confirmar teléfono oficial: **`55-6532-1911`** (validado; WhatsApp y llamada habilitados)
  - [ ] Confirmar si los 5 productos adicionales del inventario (Dátil con Nuez, Cacahuate Enchilado, Nuez Pecana, Palomitas) entran como borrador/pendiente o se omiten por ahora
  - [x] Fotografías del catálogo oficial de 25 productos cubiertas al **100%**
  - [ ] Confirmar precios oficiales de nuevos productos con foto (*Caja Especial 4 frascos*, *Dulces de Dátil y Nuez* y *Palomitas*) cuando decidas incorporarlos al carrito
  - [ ] Confirmar texto base de "Nosotros", "Aviso de privacidad" y "Términos y condiciones" (borradores editables)

---

## Fase 1 — Tienda Pública (MVP Actual · Sin costos externos)
> Prioridad: identidad visual gourmet (negro, dorado, crema), experiencia Mobile First, catálogo real con variantes y carrito persistente.

### 1.1 Base del proyecto y arquitectura
- [x] Inicializar app web en `src/` (React + TypeScript + Tailwind CSS + Vite + React Router)
- [x] Configurar arquitectura modular preparada para conectar base de datos (capa de datos desacoplada)
- [x] Centralizar configuración comercial editable (marca, contactos, redes, textos de inicio)
- [x] Cargar paleta gourmet (`#101010`, `#1A1A1A`, `#C6A66B`, `#F5EFE3`, `#FFFFFF`, `#A3A3A3`), tipografías (`Playfair Display` + `Montserrat`) y logotipo oficial (`Mexicanitos_logo.png`)

### 1.2 Catálogo y datos reales
- [x] Cargar las **6 categorías reales** (Nueces y Semillas, Deshidratados, Deshidratados Enchilados, Gomitas, Gomitas Enchiladas, Enchocolatados)
- [x] Cargar los **25 productos oficiales** con sus presentaciones, gramajes y precios reales del PDF (`Frasco 6.7 oz`, `Bolsa Small`, `Bolsa Medium`, `Bolsa Big`, `Bolsa Extra Big 1 kg`) y distintivos (`ESENCIAL`, `CONSENTIDO`, `FAVORITO`, `NUEVO`, `RECIENTE`)
- [x] Asociar las 25 fotografías oficiales descargadas (100% del catálogo) con galerías múltiples, respetando formato original y sin encimar gramajes

### 1.3 Vistas y flujo de compra público
- [x] Encabezado fijo con logo, menú simple, buscador y carrito con contador + pie de página completo
- [x] Página de inicio (`/`) con Hero, categorías, destacados/favoritos/novedades, cómo pedir y contacto
- [x] Catálogo (`/catalogo` y `/categoria/:slug`) con buscador, filtros (categoría, presentación, disponibilidad, precio) y ordenamiento
- [x] Detalle de producto (`/producto/:slug`) con galería, selector de presentación/gramaje, precio dinámico, cantidad, botón compartir y relacionados (sin inventar datos nutrimentales)
- [x] Carrito lateral desplegable y página de carrito (`/carrito`) con persistencia local (sin guardar datos personales), subtotales y resumen
- [x] Flujo de registro de pedido en modo Fase 1 (`/pedido` con selector Cliente/Vendedor, nombre, celular 10 dígitos, correo opcional y `/confirmacion` con copia e impresión, listo para conectarse a Supabase en Fase 2)
- [x] Páginas institucionales (`/nosotros`, `/contacto`, `/aviso-privacidad`, `/terminos`) y vista imprimible `/lista-precios`
- [x] Efecto sutil de nieve de temporada (`SeasonalSnowfall.tsx`) activable desde configuración (`seasonalEffect: 'snow' | 'none'`)

### 1.4 Validación Fase 1
- [x] Verificar compilación estricta (`tsc -b && vite build`) sin errores
- [ ] Revisión y aprobación del propietario para pasar a Fase 2 (Supabase + pedidos en servidor)

---

## Fase 2 — Pedidos y Persistencia (PocketBase en Docker + Caddy existente en VPS Hostinger KVM 1)
> Estrategia: Desarrollo en Mac (`localhost`, rama `dev`) · Producción en VPS (`mexicanitos.mx`, rama `main`)  
> Guía detallada: `docs/guia_vps_hostinger_pocketbase.md`

- [x] Inicializar Git y subir versión `v1.0-fase1` a GitHub (`main` y `dev`) + optimizar fotos a WebP (-86.7%)
- [x] Configurar acceso SSH por llave (`vps-mexicanitos`) y completar revisión de solo lectura del VPS (Docker 29.10, Compose v5.8, Caddy activo en 80/443, puerto `8090` libre, `citas.sbhconsultoria.tech` identificado y protegido)
- [x] Actualizar registros DNS de `mexicanitos.mx` (`@`, `www`, `api`, `admin` → `2.25.115.193`, propagación verificada al 100% y correo intacto)
- [x] Crear infraestructura Docker de PocketBase (`backend/pocketbase/`) + 15 colecciones, reglas estrictas de privacidad, semilla de 25 productos/148 variantes y hook seguro de pedidos (folio `MXT-YYYYMMDD-0001`, validación de precios/disponibilidad e idempotencia)
- [x] Conectar tienda web a PocketBase y ejecutar suite formal de **13 Casos de Prueba (CdP-01 a CdP-13) con Playwright** — **13/13 aprobados** (`docs/reporte_pruebas_fase2.md`)
- [x] Agregar sitios virtuales de `mexicanitos.mx`, `www`, `api` y `admin` en `/etc/caddy/Caddyfile` (HTTPS automático Let's Encrypt verificado, `citas.sbhconsultoria.tech` 100% intacto)
- [x] Desplegar **`v1.1-fase2`** en **`https://mexicanitos.mx`** + **`https://api.mexicanitos.mx`** (verificado `200 OK`, 6 categorías / 25 productos y privacidad `403`)
- [x] Crear Superadmin de producción en el VPS y activar respaldos automáticos diarios desde `https://admin.mexicanitos.mx` (Settings → Backups)

---

## Fase 2.5 — Calidad, Deuda Técnica y Seguridad (Pre-Fase 3)
> Documentos vivos: `docs/plan_deuda_tecnica.md` y `docs/matriz_vulnerabilidades.md`

### A. Plan de Deuda Técnica (`docs/plan_deuda_tecnica.md`)
- [x] Auditar código, dependencias y operación para identificar y priorizar Deuda Técnica (`DT-01` a `DT-07`)
- [x] **Ola 1 (Completada en `v1.1.1-hardening`):**
  - [x] `DT-01` Hidratar `storeSettings` en vivo desde PocketBase (`public_store_config`) para editar nieve/textos/teléfono sin recompilar
  - [x] `DT-03` Aplicar división de código por ruta (`React.lazy` + `Suspense`) antes de agregar el Panel Admin
  - [x] `DT-04` Blindar `deploy/deploy.sh` (validar rama `main` + chequeo `/api/health`) y ajustar zona horaria del host VPS a `America/Mexico_City`
  - [x] `DT-05` Agregar `robots.txt` (excluyendo `/admin`), `sitemap.xml` y títulos `<title>` dinámicos por página
- [ ] **Ola 2 (Con Fase 3 / Negocio):**
  - [x] `DT-02` Integrar carga nativa de fotos en PocketBase Storage al crear CRUD de productos y categorías en Fase 3 (`dev`)
  - [x] `DT-06` Base de datos temporal aislada (`npm run test:e2e:isolated`) para corridas limpias de Playwright (`dev`)
  - [ ] `DT-07` Incorporar precios oficiales de *Caja Especial*, *Dulces de Dátil y Nuez* y *Palomitas* (borradores ya precargados en `/admin/productos`)

### B. Matriz Viva de Vulnerabilidades (`docs/matriz_vulnerabilidades.md`)
- [x] Ejecutar diagnóstico integral (código, `npm audit` = 0, cabeceras HTTPS y postura del VPS) y crear Matriz Viva (`VUL-01` a `VUL-07`)
- [x] **Prioridad 1 (Alta — 4/4 Cerradas en `v1.1.1-hardening`):**
  - [x] `VUL-01` Agregar cabeceras HTTP de seguridad (HSTS, CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy) en Caddy
  - [x] `VUL-02` Restringir CORS de PocketBase a `https://mexicanitos.mx` y corregir detección de IP real (`X-Forwarded-For`) + límite por celular en `orders.pb.js`
  - [x] `VUL-03` Deshabilitar login SSH por contraseña (`01-hardening.conf`, solo llave SSH verificada)
  - [x] `VUL-05` Agregar `X-Robots-Tag: noindex, nofollow` en `api.mexicanitos.mx` y `admin.mexicanitos.mx`
- [ ] **Prioridad 2 (Media — Infraestructura):**
  - [x] `VUL-04` Ejecutar contenedor `mexicanitos-pocketbase` como usuario no-root (`uid 1000`) + `no-new-privileges`
  - [x] `VUL-06` (Parte 1) Habilitar Swap de `2 GB` en el VPS (`free -h` verificado)
  - [ ] `VUL-06` (Parte 2) Configurar copia externa (*off-site*) de respaldos diarios (Cloudflare R2 S3 o Google Drive)
- [ ] **Prioridad 3 (Baja — Gobierno / Fase 3):**
  - [ ] `VUL-07` Aprobación final de Aviso de Privacidad y Términos (`v1.0`) + flujo de atención ARCO en Panel Admin

---

## Fase 3 — Panel Administrativo (COMPLETADA EN PRODUCCIÓN · `v1.2.0-fase3`)
- [x] Autenticación segura (`/admin/login`) con roles Administrador y Operador en servidor (sin registro público, `noindex`, badge Dev/Prod)
- [x] Dashboard con métricas reales (`/admin/dashboard`: pedidos hoy/pendientes/confirmados/entregados/cancelados, solicitados vs entregados vs pagos, ticket promedio, top productos)
- [x] Gestión de productos, variantes, fotos nativas en PocketBase Storage (`DT-02`), borradores `DT-07` e importación/exportación CSV con vista previa (`/admin/productos`, `/admin/categorias`)
- [x] Gestión de pedidos, ciclo de vida de 7 estados con motivo obligatorio al cancelar, pagos informativos, ajustes auditados, WhatsApp e historial (`/admin/pedidos`)
- [x] Directorio privado de clientes + módulo ARCO (`VUL-07`), reportes comerciales con gráficas (`/admin/reportes`) y configuración comercial viva + equipo + modo mantenimiento (`/admin/configuracion`)
- [x] Suite automatizada Playwright en base aislada (`DT-06`) — 21/21 pruebas aprobadas (`docs/reporte_pruebas_fase3.md`)
- [x] Revisión manual aprobada, merge `dev -> main` (`v1.2.0-fase3`), despliegue en VPS y atajo `admin.mexicanitos.mx -> mexicanitos.mx/admin` verificados en vivo

---

## Fase 4 — Integraciones y Optimización
- [ ] Enlace oficial de WhatsApp con resumen prellenado (requiere teléfono validado)
- [ ] Notificaciones por correo transaccional (`info@mexicanitos.mx` / `hola.mexicanitos@outlook.com` y cliente opcional)
- [ ] Inventario avanzado con reservas y movimientos (`/admin/inventario`)
- [ ] Reportes comerciales y exportación CSV (`/admin/reportes`)
- [ ] SEO completo (Open Graph, sitemap, robots.txt) y PWA instalable
- [ ] Ejecutar matriz completa de pruebas obligatorias (sección 31 del Mega Prompt)
