# Reporte de Pruebas Automatizadas (Playwright) — Fase 1 y Fase 2

**Proyecto:** Tienda Mexicanitos (*Mexicanitos de Autor*)  
**Fecha de ejecución:** 22 de diciembre de 2026 (hora CDMX)  
**Entorno:** Desarrollo local Mac (`http://localhost:5173` + PocketBase `v0.40.6` en `http://127.0.0.1:8090`)  
**Herramienta:** `@playwright/test` + Chromium (`npm run test:e2e` en `src/`)  
**Archivo de suite:** `src/tests/e2e/tienda-mexicanitos.spec.ts`  
**Resultado global:** **13 / 13 Casos de Prueba aprobados (100%)** en **12.4 s**

---

## 1. Matriz de Casos de Prueba (CdP) Ejecutados

| ID | Escenario (Sección 31 del Mega Prompt) | Resultado | Duración | Evidencia / Validación realizada |
| :--- | :--- | :---: | :---: | :--- |
| **CdP-01** | Catálogo público sin autenticación (25 productos y fotos WebP) | **APROBADO** | 1.1 s | 25 tarjetas renderizadas, 0 "Fotografía pendiente", 25/25 imágenes WebP cargadas con `naturalWidth > 0`, 0 errores de consola. |
| **CdP-02** | Persistencia del carrito al recargar y privacidad de `localStorage` | **APROBADO** | 771 ms | Carrito conservado tras `page.reload()`; `localStorage` solo contiene IDs y cantidades, cero datos personales (`customerName`/`Phone`/`Email`). |
| **CdP-03** | Pedido con un producto sin correo electrónico + folio real + WhatsApp | **APROBADO** | 869 ms | Folio real generado en servidor (`MXT-YYYYMMDD-XXXX`), total exacto (`$158 MXN`), carrito limpiado tras confirmación, enlace WhatsApp a `525565321911` con folio incluido. |
| **CdP-04** | Pedido con múltiples productos y distintas variantes del mismo producto (modo Vendedor) | **APROBADO** | 1.4 s | *Bombones* Frasco (`$95`) + *Bombones* Bolsa 100 g (`$49`) + *Cacahuate Japonés* 50 g (`$30`) = `$174 MXN`; 3 partidas en confirmación y etiqueta de vendedor. |
| **CdP-05** | Número celular inválido (UI y servidor) | **APROBADO** | 552 ms | Bloqueado en formulario (`/pedido`) con mensaje claro y rechazado directo en API con HTTP `400 VALIDATION_ERROR`. |
| **CdP-06** | Correo electrónico inválido (UI y servidor) | **APROBADO** | 623 ms | Bloqueado en formulario (`/pedido`) y rechazado directo en API con HTTP `400 VALIDATION_ERROR`. |
| **CdP-07** | Carrito vacío (UI y servidor) | **APROBADO** | 321 ms | `/pedido` muestra estado vacío sin botón de confirmación y API rechaza `items: []` con HTTP `400 EMPTY_CART`. |
| **CdP-08** | Producto agotado o no disponible | **APROBADO** | 667 ms | API rechaza SKU no disponible con HTTP `409 PRODUCT_UNAVAILABLE`; UI muestra alerta clara `"Producto agotado."` conservando el carrito intacto. |
| **CdP-09** | Cambio de precio antes de confirmar (contra PocketBase real) | **APROBADO** | 675 ms | PocketBase real detecta diferencia (`$10` vs `$49`) con `409 PRICE_CHANGED`; UI muestra ambos precios, solicita aceptación explícita y registra el pedido al precio vigente (`$49 MXN`). |
| **CdP-10** | Doble clic / reintento simultáneo (Idempotencia) | **APROBADO** | 9 ms | Primer envío `201` (`deduplicated: false`), segundo envío con misma `idempotencyKey` devuelve `200` (`deduplicated: true`) con exactamente el **mismo folio**. |
| **CdP-11** | Pérdida de conexión durante el registro | **APROBADO** | 1.9 s | Al abortar la red (`route.abort('failed')`), muestra alerta `"Sin conexión"` y al ir a `/carrito` los productos siguen intactos. |
| **CdP-12** | Seguridad y privacidad (datos de otros clientes y tablas privadas) | **APROBADO** | 317 ms | Las 8 colecciones privadas (`customers`, `orders`, `order_items`, `order_status_history`, `privacy_consents`, `payments`, `audit_logs`, `order_counters`) responden `403 Forbidden` sin autenticación; `/confirmacion` sin sesión no muestra pedidos ajenos. |
| **CdP-13** | Visualización responsive en Teléfono, Tableta y Escritorio | **APROBADO** | 1.4 s | 0 px de desbordamiento horizontal en `390×844` (Teléfono), `768×1024` (Tableta) y `1280×800` (Escritorio) a través de `/`, `/catalogo`, `/lista-precios` y `/carrito`. |

---

## 2. Escenarios de Fases Posteriores (no ejecutados aún por alcance)

Siguiendo la regla de transparencia del documento maestro, estos 3 escenarios permanecen **Pendientes** hasta que se implementen sus módulos correspondientes:
- **Cancelación de pedido (flujo administrativo):** Fase 3 — Panel Administrativo.
- **Acceso administrativo no autorizado (roles Administrador / Operador en `/admin`):** Fase 3 — Panel Administrativo.
- **Error en el servicio de correo transaccional:** Fase 4 — Integraciones de correo.

---

## 3. Hallazgos y ajustes durante la corrida de Playwright
- **No se encontraron defectos funcionales en la aplicación ni en PocketBase.**
- **Ajustes realizados en los scripts de prueba:**
  1. En `CdP-01`, la foto #25 (*Pasa cubierta con chocolate sin azúcar*) usa carga diferida (`loading="lazy"`), por lo que se agregó desplazamiento automático en el test para validar la carga completa de todas las imágenes diferidas.
  2. En `CdP-02` a `CdP-11`, se acotó el selector al botón principal `"Agregar al carrito"` (`.first()`) para distinguir entre el producto principal y los 4 productos relacionados mostrados al pie de la ficha.

---

## 4. Cómo volver a ejecutar esta suite antes de futuras liberaciones

```bash
cd src
npm run test:e2e
```

Para abrir el reporte visual HTML de Playwright:

```bash
npx playwright show-report src/playwright-report
```
