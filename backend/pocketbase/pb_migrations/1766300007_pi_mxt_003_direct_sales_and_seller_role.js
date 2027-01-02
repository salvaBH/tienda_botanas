/// <reference path="../pb_data/types.d.ts" />

/**
 * Migración PI-MXT-003 (Venta Directa y Rol Vendedor):
 * - Amplía `admin_users.role` a 3 roles oficiales: `admin` | `operator` | `seller`.
 * - Agrega metadatos de Venta Directa a `orders`:
 *   - `order_origin`: `storefront` | `direct_sale`
 *   - `on_behalf_of_customer`: bool (indicador explícito "A nombre del Comprador")
 *   - `seller_user_id`: referencia al ID del usuario autenticado que registró la venta directa.
 */
migrate((app) => {
  // 1. admin_users: agregar rol `seller` (Vendedor)
  const adminUsers = app.findCollectionByNameOrId("admin_users")
  if (adminUsers) {
    const roleField = adminUsers.fields.getByName("role")
    if (roleField) {
      roleField.values = ["admin", "operator", "seller"]
    }
    app.save(adminUsers)
  }

  // 2. orders: campos de trazabilidad para Venta Directa
  const orders = app.findCollectionByNameOrId("orders")
  if (orders) {
    if (!orders.fields.getByName("order_origin")) {
      orders.fields.add(
        new SelectField({
          name: "order_origin",
          maxSelect: 1,
          values: ["storefront", "direct_sale"],
        })
      )
    }
    if (!orders.fields.getByName("on_behalf_of_customer")) {
      orders.fields.add(
        new BoolField({
          name: "on_behalf_of_customer",
        })
      )
    }
    if (!orders.fields.getByName("seller_user_id")) {
      orders.fields.add(
        new TextField({
          name: "seller_user_id",
          max: 40,
        })
      )
    }
    app.save(orders)
  }
}, () => {
  // Migración aditiva: no se eliminan campos ni roles para preservar historial
})
