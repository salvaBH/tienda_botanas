# Plan Priorizado de Deuda Técnica — Tienda Mexicanitos

**Última actualización:** 26 de diciembre de 2026 (Fase 3 en rama `dev` — pendiente aprobación para `v1.2.0-fase3`)  
**Versión actual en producción:** `v1.1.1-hardening` (`https://mexicanitos.mx`) · **Rama `dev`:** Fase 3 lista para validación  
**Objetivo:** Identificar, priorizar y resolver deuda técnica de forma incremental antes de que frene las Fases 3 y 4, manteniendo el portal ligero, mantenible y seguro.

---

## 1. Inventario y Priorización de Deuda Técnica

| ID | Área | Descripción (en lenguaje claro) | Impacto | Esfuerzo | Cuándo resolver | Estado |
| :--- | :--- | :--- | :---: | :---: | :--- | :---: |
| **DT-01** | Arquitectura / Configuración | **Configuración comercial en vivo desde PocketBase:** creado `StoreSettingsContext` hidratado desde `GET /api/mexicanitos/catalog` (`public_store_config`) y editor visual completo en `/admin/configuracion` (nieve, teléfono, textos legales, modo mantenimiento). | **Alto** | Bajo | **Resuelto en Ola 1 (`v1.1.1-hardening`) + ampliado en Fase 3** | **Resuelto** |
| **DT-02** | Catálogo / Almacenamiento | **Subida nativa de fotos en PocketBase Storage:** migración `1766300003_phase3_admin_panel.js` agregó `image_file` (WebP/JPG/PNG, máx. 5 MB) a `product_images` y `categories`, con carga nativa en `/admin/productos` y `/admin/categorias`, compatible con las 25 fotos estáticas existentes. | **Alto** | Medio | **Resuelto en Fase 3 (`dev`)** | **Resuelto (en `dev`)** |
| **DT-03** | Rendimiento Frontend | **División de código por ruta (*code splitting*):** implementado `React.lazy` + `Suspense` en `App.tsx`; las 8 páginas del Panel Admin cargan bajo demanda en chunks separados sin añadir peso a la tienda pública (`109.8 KB` gzip inicial). | **Medio** | Bajo | **Resuelto en Ola 1 (`v1.1.1-hardening`)** | **Resuelto** |
| **DT-04** | DevOps / Despliegue | **Script `deploy/deploy.sh` blindado + VPS en hora CDMX:** `deploy.sh` exige rama `main` limpia, aplica `chown 1000:1000`, verifica `/api/health` y privacidad `403`; VPS ajustado a `America/Mexico_City (CST, -0600)` y Caddyfile formateado con `caddy fmt`. | **Medio** | Bajo | **Resuelto en Ola 1 (`v1.1.1-hardening`)** | **Resuelto** |
| **DT-05** | SEO y Metadatos | **SEO técnico básico:** creados `robots.txt` (excluyendo `/admin`, `/carrito`, `/pedido`, `/confirmacion`), `sitemap.xml`, títulos `<title>` dinámicos y `<meta name="robots" content="noindex, nofollow">` en todas las rutas `/admin/*`. | **Medio** | Bajo | **Resuelto en Ola 1 (`v1.1.1-hardening`) + Fase 3** | **Resuelto** |
| **DT-06** | Calidad / Pruebas QA | **Base de datos efímera aislada para Playwright:** creado `src/scripts/run-e2e-isolated.sh` (`npm run test:e2e:isolated`) que levanta un PocketBase temporal en `/tmp` (puerto `8091`) y Vite en `5174`, corre las 21 pruebas y limpia automáticamente sin contaminar `pb_data` ni producción. | **Bajo** | Bajo | **Resuelto en Fase 3 (`dev`)** | **Resuelto (en `dev`)** |
| **DT-07** | Contenido Comercial | **Productos con foto WebP lista esperando precio oficial:** *Caja Especial (4 frascos)*, *Dulces de Dátil y Nuez* y *Palomitas Gourmet* ya fueron precargados como **borradores ocultos** en `/admin/productos` (migración `1766300004_seed_dt07_drafts.js`) con sus fotos WebP vinculadas; listos para capturar precio y publicar en 1 clic. | **Bajo** | Negocio (5 min) | **Cuando el propietario defina precios** | Listo en borrador (espera precios) |

---

## 2. Plan de Ejecución (2 Olas)

### Ola 1 — Sprint de Endurecimiento (`v1.1.1-hardening` · **COMPLETADA**)
1. ~~**DT-01:**~~ Hidratar `storeSettings` en vivo desde `GET /api/mexicanitos/catalog` (`StoreSettingsContext.tsx`).
2. ~~**DT-03:**~~ Implementar carga diferida por ruta (`React.lazy` + `Suspense`) en `App.tsx`.
3. ~~**DT-04:**~~ Blindar `deploy/deploy.sh`, ajustar zona horaria del VPS a `America/Mexico_City` y formatear `/etc/caddy/Caddyfile`.
4. ~~**DT-05:**~~ Publicar `robots.txt`, `sitemap.xml` y títulos `<title>` dinámicos por ruta.

### Ola 2 — Acompañando Fase 3 y Fase 4 (sin retrabajo)
5. ~~**DT-02:**~~ Soporte nativo de subida de fotografías en PocketBase Storage (`product_images` y `categories`, máx. 5 MB WebP/JPG/PNG) implementado y verificado en Fase 3 (`dev`).
6. ~~**DT-06:**~~ Base de datos efímera aislada (`src/scripts/run-e2e-isolated.sh` · `npm run test:e2e:isolated`) implementada y verificada en Fase 3 (`dev`).
7. **DT-07:** Borradores ocultos de *Caja Especial (4 frascos)*, *Dulces de Dátil y Nuez* y *Palomitas Gourmet* ya precargados con fotos WebP en `/admin/productos`; listos para publicar en cuanto el propietario autorice precios oficiales.

---

## 3. Historial de Resolución

| Fecha | ID | Acción realizada | Commit / Evidencia |
| :--- | :--- | :--- | :--- |
| 2026-12-23 | — | Diagnóstico inicial y creación del Plan de Deuda Técnica | Auditoría post-MVP `v1.1-fase2` (`dd9ff6a`) |
| 2026-12-23 | DT-01, DT-03, DT-04, DT-05 | Cierre completo de Ola 1, validación Playwright `13/13` y publicación en producción | `7fb2c71` / tag `v1.1.1-hardening` (`6d68919`) |
| 2026-12-26 | DT-02, DT-06 (y borradores DT-07) | Subida nativa de fotos a PocketBase Storage, base aislada Playwright (`npm run test:e2e:isolated`) y borradores `DT-07` en rama `dev` | Suite Playwright aislada `21/21` (`docs/reporte_pruebas_fase3.md`) |
