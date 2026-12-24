# Plan Priorizado de Deuda Técnica — Tienda Mexicanitos

**Última actualización:** 23 de diciembre de 2026  
**Versión auditada:** `v1.1-fase2` (Producción en `https://mexicanitos.mx` + rama `dev`)  
**Objetivo:** Identificar, priorizar y resolver deuda técnica de forma incremental antes de que frene las Fases 3 y 4, manteniendo el portal ligero, mantenible y seguro.

---

## 1. Inventario y Priorización de Deuda Técnica

| ID | Área | Descripción (en lenguaje claro) | Impacto | Esfuerzo | Cuándo resolver | Estado |
| :--- | :--- | :--- | :---: | :---: | :--- | :---: |
| **DT-01** | Arquitectura / Configuración | **Configuración comercial estática en frontend:** PocketBase ya entrega `public_store_config` (`store_settings`), pero la tienda aún lee el archivo fijo `src/app/config/storeSettings.ts`. Impide cambiar efecto de nieve, teléfono o mensajes sin recompilar. | **Alto** | Bajo (20 min) | **Ahora (Sprint de endurecimiento)** | Pendiente |
| **DT-02** | Catálogo / Almacenamiento | **Doble fuente de catálogo y fotos estáticas:** existen definiciones en `catalog.ts` (fallback) y en PocketBase, y las fotos se sirven desde `/productos/*.webp` en lugar de PocketBase Storage. Al editar/crear productos en Fase 3 se requerirá carga nativa de imágenes en PocketBase. | **Alto** | Medio (45 min) | **Inicio de Fase 3** | Pendiente |
| **DT-03** | Rendimiento Frontend | **Bundle JS único (`422 KB` / `116 KB` gzip) sin división por ruta (*code splitting*):** hoy carga rápido, pero al sumar el Panel Admin de Fase 3 los clientes descargarían código administrativo innecesario. | **Medio** | Bajo (15 min) | **Ahora (antes de Fase 3)** | Pendiente |
| **DT-04** | DevOps / Despliegue | **Script `deploy/deploy.sh` sin candado de rama `main` + host VPS en `Etc/UTC`:** el script permite desplegar por error desde `dev` sin comprobar rama limpia ni salud post-despliegue; el sistema operativo del VPS sigue en UTC (aunque el contenedor Docker ya usa `America/Mexico_City`). | **Medio** | Bajo (10 min) | **Ahora (Sprint de endurecimiento)** | Pendiente |
| **DT-05** | SEO y Metadatos | **Faltan `robots.txt`, `sitemap.xml` y títulos `<title>` dinámicos por página:** todas las rutas comparten el mismo título HTML y no existe `robots.txt` excluyendo `/admin`. | **Medio** | Bajo (15 min) | **Ahora (Sprint de endurecimiento)** | Pendiente |
| **DT-06** | Calidad / Pruebas QA | **Pruebas Playwright ensucian la base local `pb_data`:** cada corrida de `npm run test:e2e` crea 4 pedidos de prueba en la misma base de desarrollo local en lugar de usar un directorio aislado de pruebas (`pb_data_test`). | **Bajo** | Bajo (15 min) | **Antes de ampliar tests en Fase 3** | Pendiente |
| **DT-07** | Contenido Comercial | **Productos con foto WebP lista pero sin precio oficial:** *Caja Especial (4 frascos)*, *Dulces de Dátil y Nuez* y *Palomitas* (3 sabores) están listos en `assets/productos/` esperando precios oficiales de negocio. | **Bajo** | Negocio (5 min técnicos) | **Cuando el propietario defina precios** | En espera de negocio |

---

## 2. Plan de Ejecución Propuesto (2 Olas)

### Ola 1 — Sprint corto de Endurecimiento (recomendado ejecutar AHORA, ~1 hora)
Resuelve lo que da más retorno inmediato y deja el terreno impecable para Fase 3:
1. **DT-01:** Hidratar `storeSettings` en vivo desde `GET /api/mexicanitos/catalog` (con fallback local instantáneo), permitiendo prender/apagar la nieve de temporada o cambiar datos desde PocketBase al instante.
2. **DT-03:** Implementar carga diferida por ruta (`React.lazy` + `Suspense`) en `App.tsx`.
3. **DT-04:** Blindar `deploy/deploy.sh` (validar rama `main` limpia + chequeo `https://api.mexicanitos.mx/api/health` automático), ajustar zona horaria del VPS a `America/Mexico_City` y formatear `/etc/caddy/Caddyfile`.
4. **DT-05:** Agregar `robots.txt` (excluyendo `/admin`), `sitemap.xml` inicial y títulos `<title>` dinámicos por página.

### Ola 2 — Acompañando Fase 3 y Fase 4 (sin retrabajo)
5. **DT-02:** Soporte nativo de subida de fotografías en PocketBase Storage al construir el CRUD de productos en Fase 3.
6. **DT-06:** Base de datos efímera aislada para correr Playwright en limpio al sumar los Casos de Prueba de Fase 3.
7. **DT-07:** Activar *Caja Especial*, *Dulces de Dátil y Nuez* y *Palomitas* en catálogo en cuanto el propietario autorice precios oficiales.

---

## 3. Historial de Resolución

| Fecha | ID | Acción realizada | Commit / Evidencia |
| :--- | :--- | :--- | :--- |
| 2026-12-23 | — | Diagnóstico inicial y creación del Plan de Deuda Técnica | Auditoría post-MVP `v1.1-fase2` |
