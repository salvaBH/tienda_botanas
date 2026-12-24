# Plan Priorizado de Deuda Técnica — Tienda Mexicanitos

**Última actualización:** 23 de diciembre de 2026 (Ola 1 cerrada en `v1.1.1-hardening`)  
**Versión actual en producción:** `v1.1.1-hardening` (`https://mexicanitos.mx` + rama `dev`)  
**Objetivo:** Identificar, priorizar y resolver deuda técnica de forma incremental antes de que frene las Fases 3 y 4, manteniendo el portal ligero, mantenible y seguro.

---

## 1. Inventario y Priorización de Deuda Técnica

| ID | Área | Descripción (en lenguaje claro) | Impacto | Esfuerzo | Cuándo resolver | Estado |
| :--- | :--- | :--- | :---: | :---: | :--- | :---: |
| **DT-01** | Arquitectura / Configuración | **Configuración comercial en vivo desde PocketBase:** creado `StoreSettingsContext` hidratado desde `GET /api/mexicanitos/catalog` (`public_store_config`) con respaldo local instantáneo. Ya es posible cambiar efecto de nieve, teléfono o textos desde PocketBase sin recompilar. | **Alto** | Bajo | **Resuelto en Ola 1 (`v1.1.1-hardening`)** | **Resuelto** |
| **DT-02** | Catálogo / Almacenamiento | **Doble fuente de catálogo y fotos estáticas:** existen definiciones en `catalog.ts` (fallback) y en PocketBase, y las fotos se sirven desde `/productos/*.webp` en lugar de PocketBase Storage. Al editar/crear productos en Fase 3 se requerirá carga nativa de imágenes en PocketBase. | **Alto** | Medio (45 min) | **Inicio de Fase 3** | Pendiente |
| **DT-03** | Rendimiento Frontend | **División de código por ruta (*code splitting*):** implementado `React.lazy` + `Suspense` en `App.tsx`; el paquete inicial bajó de `422 KB` (`116.6 KB` gzip) a `363.9 KB` (`106.45 KB` gzip) con chunks independientes por página, listo para aislar el futuro Panel Admin. | **Medio** | Bajo | **Resuelto en Ola 1 (`v1.1.1-hardening`)** | **Resuelto** |
| **DT-04** | DevOps / Despliegue | **Script `deploy/deploy.sh` blindado + VPS en hora CDMX:** `deploy.sh` exige rama `main` limpia, aplica `chown 1000:1000`, verifica `/api/health` y privacidad `403`; VPS ajustado a `America/Mexico_City (CST, -0600)` y Caddyfile formateado con `caddy fmt`. | **Medio** | Bajo | **Resuelto en Ola 1 (`v1.1.1-hardening`)** | **Resuelto** |
| **DT-05** | SEO y Metadatos | **SEO técnico básico:** creados `robots.txt` (excluyendo `/admin`, `/carrito`, `/pedido`, `/confirmacion`), `sitemap.xml` y títulos `<title>` dinámicos por página, categoría y producto. | **Medio** | Bajo | **Resuelto en Ola 1 (`v1.1.1-hardening`)** | **Resuelto** |
| **DT-06** | Calidad / Pruebas QA | **Pruebas Playwright ensucian la base local `pb_data`:** cada corrida de `npm run test:e2e` crea 4 pedidos de prueba en la misma base de desarrollo local en lugar de usar un directorio aislado de pruebas (`pb_data_test`). | **Bajo** | Bajo (15 min) | **Antes de ampliar tests en Fase 3** | Pendiente |
| **DT-07** | Contenido Comercial | **Productos con foto WebP lista pero sin precio oficial:** *Caja Especial (4 frascos)*, *Dulces de Dátil y Nuez* y *Palomitas* (3 sabores) están listos en `assets/productos/` esperando precios oficiales de negocio. | **Bajo** | Negocio (5 min técnicos) | **Cuando el propietario defina precios** | En espera de negocio |

---

## 2. Plan de Ejecución (2 Olas)

### Ola 1 — Sprint de Endurecimiento (`v1.1.1-hardening` · **COMPLETADA**)
1. ~~**DT-01:**~~ Hidratar `storeSettings` en vivo desde `GET /api/mexicanitos/catalog` (`StoreSettingsContext.tsx`).
2. ~~**DT-03:**~~ Implementar carga diferida por ruta (`React.lazy` + `Suspense`) en `App.tsx`.
3. ~~**DT-04:**~~ Blindar `deploy/deploy.sh`, ajustar zona horaria del VPS a `America/Mexico_City` y formatear `/etc/caddy/Caddyfile`.
4. ~~**DT-05:**~~ Publicar `robots.txt`, `sitemap.xml` y títulos `<title>` dinámicos por ruta.

### Ola 2 — Acompañando Fase 3 y Fase 4 (sin retrabajo)
5. **DT-02:** Soporte nativo de subida de fotografías en PocketBase Storage al construir el CRUD de productos en Fase 3.
6. **DT-06:** Base de datos efímera aislada para correr Playwright en limpio al sumar los Casos de Prueba de Fase 3.
7. **DT-07:** Activar *Caja Especial*, *Dulces de Dátil y Nuez* y *Palomitas* en catálogo en cuanto el propietario autorice precios oficiales.

---

## 3. Historial de Resolución

| Fecha | ID | Acción realizada | Commit / Evidencia |
| :--- | :--- | :--- | :--- |
| 2026-12-23 | — | Diagnóstico inicial y creación del Plan de Deuda Técnica | Auditoría post-MVP `v1.1-fase2` (`dd9ff6a`) |
| 2026-12-23 | DT-01, DT-03, DT-04, DT-05 | Cierre completo de Ola 1, validación Playwright `13/13` y publicación en producción | `7fb2c71` / tag `v1.1.1-hardening` (`6d68919`) |
