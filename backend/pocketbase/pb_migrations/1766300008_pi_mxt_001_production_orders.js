/// <reference path="../pb_data/types.d.ts" />

/**
 * Migración PI-MXT-001 (y base compartida para PI-MXT-002):
 * - Crea colecciones privadas `production_orders` y `production_order_items` (API rules null -> 403 público).
 * - Agrega en `orders` los marcadores anti-duplicados `ev_production_order_id` y `pt_production_order_id`
 *   para impedir que un mismo pedido confirmado se contabilice dos veces en Órdenes de Producción.
 */
migrate((app) => {
  // 1. production_orders
  let prodOrders = null
  try {
    prodOrders = app.findCollectionByNameOrId("production_orders")
  } catch (_) {}

  if (!prodOrders) {
    prodOrders = new Collection({
      type: "base",
      name: "production_orders",
      listRule: null,
      viewRule: null,
      createRule: null,
      updateRule: null,
      deleteRule: null,
      indexes: [
        "CREATE UNIQUE INDEX idx_prod_orders_code ON production_orders (code)",
        "CREATE INDEX idx_prod_orders_type_date ON production_orders (order_type, production_date)",
      ],
      fields: [
        { type: "text", name: "code", required: true, max: 40 },
        {
          type: "select",
          name: "order_type",
          required: true,
          maxSelect: 1,
          values: ["EV", "PT"],
        },
        { type: "text", name: "production_date", required: true, max: 20 },
        {
          type: "select",
          name: "trigger_mode",
          required: true,
          maxSelect: 1,
          values: ["auto_16h", "manual"],
        },
        {
          type: "select",
          name: "status",
          required: true,
          maxSelect: 1,
          values: ["generada", "en_proceso", "completada", "cancelada"],
        },
        { type: "number", name: "source_orders_count", onlyInt: true, min: 0 },
        { type: "text", name: "source_order_numbers", max: 4000 },
        { type: "number", name: "total_containers", onlyInt: true, min: 0 },
        { type: "number", name: "total_grams", onlyInt: true, min: 0 },
        { type: "text", name: "notes", max: 1000 },
        { type: "text", name: "created_by", max: 120 },
        { type: "autodate", name: "created", onCreate: true, onUpdate: false },
        { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
      ],
    })
    app.save(prodOrders)
  }

  // 2. production_order_items
  let prodOrderItems = null
  try {
    prodOrderItems = app.findCollectionByNameOrId("production_order_items")
  } catch (_) {}

  if (!prodOrderItems) {
    prodOrderItems = new Collection({
      type: "base",
      name: "production_order_items",
      listRule: null,
      viewRule: null,
      createRule: null,
      updateRule: null,
      deleteRule: null,
      indexes: [
        "CREATE INDEX idx_prod_items_order ON production_order_items (production_order_id)",
        "CREATE INDEX idx_prod_items_family ON production_order_items (family_name)",
      ],
      fields: [
        {
          type: "relation",
          name: "production_order_id",
          required: true,
          collectionId: prodOrders.id,
          maxSelect: 1,
          cascadeDelete: true,
        },
        { type: "text", name: "family_id", max: 60 },
        { type: "text", name: "family_name", required: true, max: 120 },
        { type: "number", name: "family_order", onlyInt: true, min: 0 },
        { type: "text", name: "product_id", max: 60 },
        { type: "text", name: "product_name", required: true, max: 160 },
        { type: "text", name: "variant_id", max: 60 },
        { type: "text", name: "sku", max: 60 },
        { type: "text", name: "presentation", required: true, max: 120 },
        { type: "text", name: "container_type", max: 60 },
        { type: "number", name: "net_content", min: 0 },
        { type: "text", name: "unit", max: 20 },
        { type: "number", name: "quantity", required: true, onlyInt: true, min: 1 },
        { type: "number", name: "total_grams", onlyInt: true, min: 0 },
        { type: "autodate", name: "created", onCreate: true, onUpdate: false },
      ],
    })
    app.save(prodOrderItems)
  }

  // 3. orders: marcadores anti-duplicados para EV y PT
  const orders = app.findCollectionByNameOrId("orders")
  if (orders) {
    if (!orders.fields.getByName("ev_production_order_id")) {
      orders.fields.add(
        new TextField({
          name: "ev_production_order_id",
          max: 40,
        })
      )
    }
    if (!orders.fields.getByName("pt_production_order_id")) {
      orders.fields.add(
        new TextField({
          name: "pt_production_order_id",
          max: 40,
        })
      )
    }
    const idxList = (orders.indexes || []).filter(
      (idx) => !String(idx).includes("idx_orders_ev_prod") && !String(idx).includes("idx_orders_pt_prod")
    )
    idxList.push(
      "CREATE INDEX idx_orders_ev_prod ON orders (ev_production_order_id) WHERE ev_production_order_id != ''"
    )
    idxList.push(
      "CREATE INDEX idx_orders_pt_prod ON orders (pt_production_order_id) WHERE pt_production_order_id != ''"
    )
    orders.indexes = idxList
    app.save(orders)
  }
}, () => {
  // Migración aditiva: no elimina tablas ni columnas históricas
})
