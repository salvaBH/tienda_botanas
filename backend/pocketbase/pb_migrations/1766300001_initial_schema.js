/// <reference path="../pb_data/types.d.ts" />

migrate((app) => {
  const createOrSkip = (name, config) => {
    try {
      const existing = app.findCollectionByNameOrId(name)
      if (existing) return existing
    } catch (_) {
      // Collection does not exist yet
    }
    const collection = new Collection({
      type: "base",
      name,
      ...config,
    })
    app.save(collection)
    return app.findCollectionByNameOrId(name)
  }

  // 1. categories (lectura pública solo activas)
  const categories = createOrSkip("categories", {
    listRule: "is_active = true",
    viewRule: "is_active = true",
    createRule: null,
    updateRule: null,
    deleteRule: null,
    indexes: [
      "CREATE UNIQUE INDEX idx_categories_slug ON categories (slug)",
      "CREATE INDEX idx_categories_order ON categories (display_order)",
    ],
    fields: [
      { type: "text", name: "code_id", required: true, max: 80 },
      { type: "text", name: "name", required: true, max: 120 },
      { type: "text", name: "slug", required: true, max: 120 },
      { type: "text", name: "short_tagline", max: 200 },
      { type: "text", name: "description", max: 1000 },
      { type: "text", name: "image_url", max: 300 },
      { type: "number", name: "display_order", onlyInt: true },
      { type: "bool", name: "is_active" },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
      { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
    ],
  })

  // 2. products (lectura pública solo activos)
  const products = createOrSkip("products", {
    listRule: "is_active = true",
    viewRule: "is_active = true",
    createRule: null,
    updateRule: null,
    deleteRule: null,
    indexes: [
      "CREATE UNIQUE INDEX idx_products_slug ON products (slug)",
      "CREATE UNIQUE INDEX idx_products_code_id ON products (code_id)",
      "CREATE INDEX idx_products_category ON products (category_id)",
    ],
    fields: [
      { type: "text", name: "code_id", required: true, max: 80 },
      {
        type: "relation",
        name: "category_id",
        required: true,
        collectionId: categories.id,
        maxSelect: 1,
        cascadeDelete: false,
      },
      { type: "text", name: "name", required: true, max: 160 },
      { type: "text", name: "slug", required: true, max: 160 },
      { type: "text", name: "short_description", max: 300 },
      { type: "text", name: "description", max: 2000 },
      { type: "text", name: "ingredients", max: 1000 },
      { type: "text", name: "allergens", max: 1000 },
      { type: "text", name: "nutritional_information", max: 2000 },
      { type: "text", name: "badge", max: 40 },
      { type: "bool", name: "is_featured" },
      { type: "bool", name: "is_new" },
      { type: "number", name: "popularity_rank", onlyInt: true },
      { type: "bool", name: "has_official_photo" },
      { type: "bool", name: "is_active" },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
      { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
    ],
  })

  // 3. product_variants (precios en centavos enteros MXN; sin punto flotante)
  const productVariants = createOrSkip("product_variants", {
    listRule: "is_active = true",
    viewRule: "is_active = true",
    createRule: null,
    updateRule: null,
    deleteRule: null,
    indexes: [
      "CREATE UNIQUE INDEX idx_variants_sku ON product_variants (sku)",
      "CREATE UNIQUE INDEX idx_variants_code_id ON product_variants (code_id)",
      "CREATE INDEX idx_variants_product ON product_variants (product_id)",
    ],
    fields: [
      { type: "text", name: "code_id", required: true, max: 100 },
      {
        type: "relation",
        name: "product_id",
        required: true,
        collectionId: products.id,
        maxSelect: 1,
        cascadeDelete: false,
      },
      { type: "text", name: "sku", required: true, max: 60 },
      { type: "text", name: "presentation", required: true, max: 60 },
      { type: "text", name: "label", required: true, max: 100 },
      { type: "number", name: "net_content", required: true },
      { type: "text", name: "unit", required: true, max: 10 },
      { type: "number", name: "price_cents", required: true, onlyInt: true, min: 0 },
      { type: "number", name: "stock_quantity", onlyInt: true, min: 0 },
      { type: "number", name: "reserved_quantity", onlyInt: true, min: 0 },
      { type: "number", name: "minimum_stock", onlyInt: true, min: 0 },
      {
        type: "select",
        name: "availability_status",
        required: true,
        maxSelect: 1,
        values: ["available", "out_of_stock", "temporarily_unavailable"],
      },
      { type: "bool", name: "is_active" },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
      { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
    ],
  })

  // 4. product_images
  createOrSkip("product_images", {
    listRule: "",
    viewRule: "",
    createRule: null,
    updateRule: null,
    deleteRule: null,
    indexes: [
      "CREATE INDEX idx_images_product ON product_images (product_id, display_order)",
    ],
    fields: [
      {
        type: "relation",
        name: "product_id",
        required: true,
        collectionId: products.id,
        maxSelect: 1,
        cascadeDelete: true,
      },
      { type: "text", name: "image_url", required: true, max: 300 },
      { type: "text", name: "alt_text", max: 250 },
      { type: "number", name: "display_order", onlyInt: true },
      { type: "bool", name: "is_primary" },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
    ],
  })

  // 5. store_settings (lectura pública solo claves autorizadas is_public=true)
  createOrSkip("store_settings", {
    listRule: "is_public = true",
    viewRule: "is_public = true",
    createRule: null,
    updateRule: null,
    deleteRule: null,
    indexes: [
      "CREATE UNIQUE INDEX idx_settings_key ON store_settings (setting_key)",
    ],
    fields: [
      { type: "text", name: "setting_key", required: true, max: 100 },
      { type: "json", name: "setting_value" },
      { type: "bool", name: "is_public" },
      { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
    ],
  })

  // 6. customers (ESTRÍCTAMENTE PRIVADO: null en todas las reglas públicas)
  const customers = createOrSkip("customers", {
    listRule: null,
    viewRule: null,
    createRule: null,
    updateRule: null,
    deleteRule: null,
    indexes: [
      "CREATE UNIQUE INDEX idx_customers_phone ON customers (phone_normalized)",
    ],
    fields: [
      { type: "text", name: "full_name", required: true, max: 120 },
      { type: "text", name: "phone_normalized", required: true, max: 20 },
      { type: "text", name: "phone_formatted", max: 30 },
      { type: "email", name: "email" },
      { type: "bool", name: "marketing_consent" },
      { type: "number", name: "orders_count", onlyInt: true, min: 0 },
      { type: "text", name: "admin_notes", max: 2000 },
      { type: "date", name: "first_order_at" },
      { type: "date", name: "last_order_at" },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
      { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
    ],
  })

  // 7. order_counters (secuencia atómica diaria para folios MXT-YYYYMMDD-XXXX)
  createOrSkip("order_counters", {
    listRule: null,
    viewRule: null,
    createRule: null,
    updateRule: null,
    deleteRule: null,
    indexes: [
      "CREATE UNIQUE INDEX idx_counters_date_key ON order_counters (date_key)",
    ],
    fields: [
      { type: "text", name: "date_key", required: true, max: 12 },
      { type: "number", name: "last_seq", onlyInt: true, min: 0 },
      { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
    ],
  })

  // 8. orders (ESTRÍCTAMENTE PRIVADO; creado solo por endpoint seguro de servidor)
  const orders = createOrSkip("orders", {
    listRule: null,
    viewRule: null,
    createRule: null,
    updateRule: null,
    deleteRule: null,
    indexes: [
      "CREATE UNIQUE INDEX idx_orders_number ON orders (order_number)",
      "CREATE UNIQUE INDEX idx_orders_idempotency ON orders (idempotency_key)",
      "CREATE INDEX idx_orders_customer ON orders (customer_id)",
      "CREATE INDEX idx_orders_status ON orders (order_status)",
    ],
    fields: [
      { type: "text", name: "order_number", required: true, max: 40 },
      {
        type: "relation",
        name: "customer_id",
        required: true,
        collectionId: customers.id,
        maxSelect: 1,
        cascadeDelete: false,
      },
      {
        type: "select",
        name: "capture_mode",
        required: true,
        maxSelect: 1,
        values: ["cliente", "vendedor"],
      },
      { type: "text", name: "seller_name", max: 100 },
      { type: "text", name: "customer_name_snapshot", required: true, max: 120 },
      { type: "text", name: "customer_phone_snapshot", required: true, max: 30 },
      { type: "text", name: "customer_email_snapshot", max: 160 },
      { type: "number", name: "subtotal_cents", onlyInt: true, min: 0 },
      { type: "number", name: "discount_cents", onlyInt: true, min: 0 },
      { type: "number", name: "delivery_cost_cents", onlyInt: true, min: 0 },
      { type: "number", name: "total_cents", onlyInt: true, min: 0 },
      { type: "text", name: "currency", required: true, max: 10 },
      {
        type: "select",
        name: "order_status",
        required: true,
        maxSelect: 1,
        values: [
          "Pendiente de confirmación",
          "Confirmado",
          "En preparación",
          "Listo para entrega",
          "En entrega",
          "Entregado",
          "Cancelado",
        ],
      },
      {
        type: "select",
        name: "payment_status",
        required: true,
        maxSelect: 1,
        values: ["Pendiente", "Parcial", "Pagado", "Reembolsado"],
      },
      { type: "text", name: "delivery_method", required: true, max: 80 },
      { type: "text", name: "customer_notes", max: 500 },
      { type: "text", name: "internal_notes", max: 2000 },
      { type: "text", name: "idempotency_key", required: true, max: 120 },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
      { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
    ],
  })

  // 9. order_items (snapshot inmutable de precios y nombres vigentes al momento del pedido)
  createOrSkip("order_items", {
    listRule: null,
    viewRule: null,
    createRule: null,
    updateRule: null,
    deleteRule: null,
    indexes: [
      "CREATE INDEX idx_order_items_order ON order_items (order_id)",
    ],
    fields: [
      {
        type: "relation",
        name: "order_id",
        required: true,
        collectionId: orders.id,
        maxSelect: 1,
        cascadeDelete: true,
      },
      {
        type: "relation",
        name: "product_id",
        required: true,
        collectionId: products.id,
        maxSelect: 1,
        cascadeDelete: false,
      },
      {
        type: "relation",
        name: "variant_id",
        required: true,
        collectionId: productVariants.id,
        maxSelect: 1,
        cascadeDelete: false,
      },
      { type: "text", name: "product_name_snapshot", required: true, max: 160 },
      { type: "text", name: "presentation_snapshot", required: true, max: 100 },
      { type: "text", name: "sku_snapshot", required: true, max: 60 },
      { type: "number", name: "unit_price_cents", required: true, onlyInt: true, min: 0 },
      { type: "number", name: "quantity", required: true, onlyInt: true, min: 1 },
      { type: "number", name: "line_total_cents", required: true, onlyInt: true, min: 0 },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
    ],
  })

  // 10. order_status_history
  createOrSkip("order_status_history", {
    listRule: null,
    viewRule: null,
    createRule: null,
    updateRule: null,
    deleteRule: null,
    indexes: [
      "CREATE INDEX idx_status_history_order ON order_status_history (order_id)",
    ],
    fields: [
      {
        type: "relation",
        name: "order_id",
        required: true,
        collectionId: orders.id,
        maxSelect: 1,
        cascadeDelete: true,
      },
      { type: "text", name: "previous_status", max: 60 },
      { type: "text", name: "new_status", required: true, max: 60 },
      { type: "text", name: "changed_by", max: 120 },
      { type: "text", name: "notes", max: 500 },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
    ],
  })

  // 11. privacy_consents
  createOrSkip("privacy_consents", {
    listRule: null,
    viewRule: null,
    createRule: null,
    updateRule: null,
    deleteRule: null,
    indexes: [
      "CREATE INDEX idx_consents_customer ON privacy_consents (customer_id)",
      "CREATE INDEX idx_consents_order ON privacy_consents (order_id)",
    ],
    fields: [
      {
        type: "relation",
        name: "customer_id",
        required: true,
        collectionId: customers.id,
        maxSelect: 1,
        cascadeDelete: false,
      },
      {
        type: "relation",
        name: "order_id",
        collectionId: orders.id,
        maxSelect: 1,
        cascadeDelete: false,
      },
      { type: "text", name: "privacy_notice_version", required: true, max: 40 },
      {
        type: "select",
        name: "consent_type",
        required: true,
        maxSelect: 1,
        values: ["privacy_notice", "marketing"],
      },
      { type: "bool", name: "consent_given" },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
    ],
  })

  // 12. payments (registro administrativo informativo, sin cobros electrónicos)
  createOrSkip("payments", {
    listRule: null,
    viewRule: null,
    createRule: null,
    updateRule: null,
    deleteRule: null,
    fields: [
      {
        type: "relation",
        name: "order_id",
        required: true,
        collectionId: orders.id,
        maxSelect: 1,
        cascadeDelete: false,
      },
      { type: "number", name: "amount_cents", required: true, onlyInt: true, min: 0 },
      { type: "text", name: "payment_method", max: 60 },
      { type: "text", name: "reference", max: 120 },
      { type: "text", name: "recorded_by", max: 120 },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
    ],
  })

  // 13. inventory_movements (preparado para modalidad avanzada en Fase 4)
  createOrSkip("inventory_movements", {
    listRule: null,
    viewRule: null,
    createRule: null,
    updateRule: null,
    deleteRule: null,
    fields: [
      {
        type: "relation",
        name: "variant_id",
        required: true,
        collectionId: productVariants.id,
        maxSelect: 1,
        cascadeDelete: false,
      },
      {
        type: "relation",
        name: "order_id",
        collectionId: orders.id,
        maxSelect: 1,
        cascadeDelete: false,
      },
      {
        type: "select",
        name: "movement_type",
        required: true,
        maxSelect: 1,
        values: ["entry", "adjustment", "reservation", "release", "delivery_deduction"],
      },
      { type: "number", name: "quantity", required: true, onlyInt: true },
      { type: "text", name: "notes", max: 500 },
      { type: "text", name: "created_by", max: 120 },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
    ],
  })

  // 14. notifications (preparado para correos en Fase 4)
  createOrSkip("notifications", {
    listRule: null,
    viewRule: null,
    createRule: null,
    updateRule: null,
    deleteRule: null,
    fields: [
      {
        type: "relation",
        name: "order_id",
        required: true,
        collectionId: orders.id,
        maxSelect: 1,
        cascadeDelete: true,
      },
      { type: "text", name: "notification_type", required: true, max: 40 },
      { type: "text", name: "recipient", required: true, max: 160 },
      {
        type: "select",
        name: "status",
        required: true,
        maxSelect: 1,
        values: ["pending", "sent", "failed", "skipped"],
      },
      { type: "number", name: "attempts", onlyInt: true, min: 0 },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
    ],
  })

  // 15. audit_logs
  createOrSkip("audit_logs", {
    listRule: null,
    viewRule: null,
    createRule: null,
    updateRule: null,
    deleteRule: null,
    fields: [
      { type: "text", name: "actor", max: 120 },
      { type: "text", name: "entity_type", required: true, max: 60 },
      { type: "text", name: "entity_id", required: true, max: 60 },
      { type: "text", name: "action", required: true, max: 60 },
      { type: "text", name: "change_summary", max: 1000 },
      { type: "autodate", name: "created", onCreate: true, onUpdate: false },
    ],
  })
}, (app) => {
  const names = [
    "audit_logs",
    "notifications",
    "inventory_movements",
    "payments",
    "privacy_consents",
    "order_status_history",
    "order_items",
    "orders",
    "order_counters",
    "customers",
    "store_settings",
    "product_images",
    "product_variants",
    "products",
    "categories",
  ]
  for (const name of names) {
    try {
      const col = app.findCollectionByNameOrId(name)
      if (col) app.delete(col)
    } catch (_) {}
  }
})
