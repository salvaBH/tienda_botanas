# Reporte de Pruebas Automatizadas (Playwright) — Fase 3: Panel Administrativo

**Fecha:** 26 de diciembre de 2026  
**Rama:** `dev` (versión candidata `v1.2.0-fase3`, pendiente aprobación para `main` y VPS)  
**Entorno de ejecución (`DT-06`):** Base de datos efímera y 100% aislada (`/tmp/mexicanitos_pb_data_test_*`, PocketBase `v0.40.6` en `127.0.0.1:8091` + Vite en `localhost:5174`), destruida automáticamente al concluir la ejecución.  
**Comando reproducible:** `npm run test:e2e:isolated` (dentro de `src/`).

---

## 1. Resumen Ejecutivo

- **Total de casos ejecutados:** **21** (**8** nuevos de Panel Administrativo Fase 3 + **13** de regresión Tienda Pública Fases 1 y 2).
- **Resultado:** **21 / 21 APROBADOS (100%)**.
- **Errores de compilación TypeScript / Vite:** **0** (`tsc -b && vite build` exitoso en `< 1 s`; las 8 rutas `/admin/*` se empaquetan en chunks separados bajo demanda).

---

## 2. Detalle de Casos de Prueba — Panel Administrativo (Fase 3)

| ID | Caso de prueba | Cobertura verificada | Resultado |
| :--- | :--- | :--- | :---: |
| **CdP-A01** | Seguridad sin sesión y SEO `noindex` | Redirección `/admin/dashboard -> /admin/login`, `<meta name="robots" content="noindex, nofollow">`, `403` en colecciones privadas (`orders`, `customers`, `payments`, `admin_users`, `audit_logs`) y `401` en API admin sin token. | **APROBADO** |
| **CdP-A02** | Login Administrador, Dashboard real y badge de entorno | Autenticación válida, carga de métricas reales (pedidos solicitados vs. entregados vs. pagos registrados) e indicador `Entorno: Desarrollo`. | **APROBADO** |
| **CdP-A03** | Ciclo de vida 7 estados, pago informativo y cancelación con motivo | Transiciones `Pendiente -> Confirmado -> En preparación -> Listo para entrega -> Entregado`, pago informativo (`Pagado`), notas internas auditadas, historial (`order_status_history`) y bloqueo al cancelar sin motivo obligatorio. | **APROBADO** |
| **CdP-A04** | Borradores `DT-07`, CRUD producto + Storage nativo (`DT-02`) | Confirmación de 3 borradores precargados (*Caja Especial*, *Dulces de Dátil y Nuez*, *Palomitas*), creación de producto con variante, subida de foto WebP real a PocketBase Storage, reflejo inmediato en `/catalogo` y archivado seguro. | **APROBADO** |
| **CdP-A05** | Directorio Clientes, módulo ARCO (`VUL-07`) y Reportes | Consulta de clientes, historial, exportación de expediente ARCO (`Acceso JSON`) y visualización de gráficas/tablas en `/admin/reportes`. | **APROBADO** |
| **CdP-A06** | Configuración en vivo (`DT-01`) — toggle nieve de temporada | Verificación de `.mxt-snow-layer` activo en `/`, apagado a `none` desde `/admin/configuracion` reflejado al instante en `/` (`0` elementos) y reactivación confirmada (`1` elemento). | **APROBADO** |
| **CdP-A07** | RBAC estricto (`Operador` vs. `Administrador`) | Creación de usuario `Operador` desde `/admin/configuracion`, inicio de sesión como `Operador`, menú de Configuración oculto, bloqueo visual y **`403 Forbidden` en servidor** al intentar `PATCH /settings`, `GET /users` y `GET /export/orders.csv`. | **APROBADO** |
| **CdP-A08** | Responsividad del Panel Admin | Cero desbordamiento horizontal en `/admin/dashboard`, `/admin/pedidos` y `/admin/productos` en **Móvil (390px)**, **Tableta (768px)** y **Escritorio (1280px)**. | **APROBADO** |

---

## 3. Regresión Tienda Pública (Fases 1 y 2)

Los **13 casos de prueba originales (`CdP-01` a `CdP-13`)** ejecutaron en la misma corrida aislada y aprobaron **13 / 13** sin ninguna regresión (catálogo de 25 productos oficiales, carrito persistente sin PII, modos Cliente/Vendedor, validaciones de celular/correo/carrito vacío, producto agotado, cambio de precio `409`, idempotencia anti-duplicados, pérdida de conexión, bloqueo `403` y responsividad).
