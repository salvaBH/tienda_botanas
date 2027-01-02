/// <reference path="../pb_data/types.d.ts" />

/**
 * Migración PI-MXT-010 (Confirmación de Pedido + Contacto Flexible + Nuevo Ciclo de Estados + Fechas OP):
 * - `customers`: hace `phone_normalized` opcional (índice único parcial `WHERE phone_normalized != ''`)
 *   y agrega `email_normalized` con índice único parcial `WHERE email_normalized != ''`.
 * - `orders`:
 *   - hace `customer_phone_snapshot` opcional (permite pedidos solo con correo electrónico).
 *   - amplía `order_status` con `Pago anticipado`, `Orden Producción PT`, `Empacado`, `Cobrado`, `Caducado`
 *     (conservando estados históricos para retrocompatibilidad).
 *   - agrega `edit_token_hash`, `expires_at`, `delivery_date`, `production_date`, `notification_channel`.
 */
migrate((app) => {
  // 1. customers: contacto flexible (celular y/o correo) con índices únicos parciales
  const customers = app.findCollectionByNameOrId("customers")
  if (customers) {
    const phoneField = customers.fields.getByName("phone_normalized")
    if (phoneField) {
      phoneField.required = false
    }
    if (!customers.fields.getByName("email_normalized")) {
      customers.fields.add(
        new TextField({
          name: "email_normalized",
          max: 160,
        })
      )
    }

    // Reemplazar índice único global por índices únicos parciales (ignoran cadenas vacías)
    const filteredIndexes = (customers.indexes || []).filter(
      (idx) => !String(idx).includes("idx_customers_phone") && !String(idx).includes("idx_customers_email")
    )
    filteredIndexes.push(
      "CREATE UNIQUE INDEX idx_customers_phone ON customers (phone_normalized) WHERE phone_normalized != ''"
    )
    filteredIndexes.push(
      "CREATE UNIQUE INDEX idx_customers_email ON customers (email_normalized) WHERE email_normalized != ''"
    )
    customers.indexes = filteredIndexes
    app.save(customers)

    // Backfill email_normalized para clientes existentes
    try {
      const existingCustomers = app.findRecordsByFilter(
        "customers",
        "email != '' && email_normalized = ''",
        "created",
        5000,
        0
      )
      for (const c of existingCustomers) {
        const em = c.getString("email").trim().toLowerCase()
        if (em) {
          c.set("email_normalized", em)
          try {
            app.save(c)
          } catch (_) {
            // Si hubiese correo duplicado histórico, evitar abortar migración
          }
        }
      }
    } catch (_) {}
  }

  // 2. orders: teléfono opcional, nuevos estados, token temporal de edición y fechas de entrega/producción
  const orders = app.findCollectionByNameOrId("orders")
  if (orders) {
    const phoneSnap = orders.fields.getByName("customer_phone_snapshot")
    if (phoneSnap) {
      phoneSnap.required = false
    }

    const statusField = orders.fields.getByName("order_status")
    if (statusField) {
      statusField.values = [
        "Pendiente de confirmación",
        "Pago anticipado",
        "Confirmado",
        "Orden Producción PT",
        "Empacado",
        "En preparación",
        "Listo para entrega",
        "En entrega",
        "Entregado",
        "Cobrado",
        "Caducado",
        "Cancelado",
      ]
    }

    if (!orders.fields.getByName("edit_token_hash")) {
      orders.fields.add(
        new TextField({
          name: "edit_token_hash",
          max: 128,
        })
      )
    }
    if (!orders.fields.getByName("expires_at")) {
      orders.fields.add(
        new DateField({
          name: "expires_at",
        })
      )
    }
    if (!orders.fields.getByName("delivery_date")) {
      orders.fields.add(
        new TextField({
          name: "delivery_date",
          max: 20,
        })
      )
    }
    if (!orders.fields.getByName("production_date")) {
      orders.fields.add(
        new TextField({
          name: "production_date",
          max: 20,
        })
      )
    }
    if (!orders.fields.getByName("notification_channel")) {
      orders.fields.add(
        new TextField({
          name: "notification_channel",
          max: 40,
        })
      )
    }

    const orderIndexes = (orders.indexes || []).filter(
      (idx) => !String(idx).includes("idx_orders_edit_token")
    )
    orderIndexes.push(
      "CREATE INDEX idx_orders_edit_token ON orders (edit_token_hash) WHERE edit_token_hash != ''"
    )
    orders.indexes = orderIndexes
    app.save(orders)
  }
}, () => {
  // Migración aditiva: no se eliminan columnas para no perder historial en producción
})
