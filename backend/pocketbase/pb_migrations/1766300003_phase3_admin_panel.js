/// <reference path="../pb_data/types.d.ts" />

/**
 * Migración Fase 3 — Panel Administrativo y Storage Nativo (DT-02 + VUL-07):
 * - Crea colección auth `admin_users` (roles: admin | operator, sin registro público).
 * - Agrega `image_file` (PocketBase Storage, máx. 5 MB, webp/jpg/png) a `product_images` y `categories`.
 * - Agrega `is_archived` a `products`, `is_featured` a `categories`, `cancel_reason` a `orders`,
 *   y campos ARCO (`arco_status`, `arco_notes`) a `customers`.
 */
migrate((app) => {
  // 1. Colección de autenticación para administradores y operadores (CERO registro público)
  let adminUsers = null
  try {
    adminUsers = app.findCollectionByNameOrId("admin_users")
  } catch (_) {}

  if (!adminUsers) {
    adminUsers = new Collection({
      type: "auth",
      name: "admin_users",
      listRule: null,
      viewRule: null,
      createRule: null,
      updateRule: null,
      deleteRule: null,
      manageRule: null,
      passwordAuth: {
        enabled: true,
        identityFields: ["email"],
      },
      fields: [
        { type: "text", name: "full_name", required: true, max: 120 },
        {
          type: "select",
          name: "role",
          required: true,
          maxSelect: 1,
          values: ["admin", "operator"],
        },
        { type: "bool", name: "is_active" },
        { type: "autodate", name: "created", onCreate: true, onUpdate: false },
        { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
      ],
    })
    app.save(adminUsers)
  }

  // 2. product_images: soporte nativo de archivos en PocketBase Storage (DT-02)
  const productImages = app.findCollectionByNameOrId("product_images")
  if (productImages) {
    const imgUrlField = productImages.fields.getByName("image_url")
    if (imgUrlField) {
      imgUrlField.required = false
    }
    if (!productImages.fields.getByName("image_file")) {
      productImages.fields.add(
        new FileField({
          name: "image_file",
          maxSelect: 1,
          maxSize: 5242880,
          mimeTypes: ["image/webp", "image/jpeg", "image/png"],
          protected: false,
        })
      )
    }
    app.save(productImages)
  }

  // 3. categories: soporte de imagen nativa y categoría destacada
  const categories = app.findCollectionByNameOrId("categories")
  if (categories) {
    if (!categories.fields.getByName("image_file")) {
      categories.fields.add(
        new FileField({
          name: "image_file",
          maxSelect: 1,
          maxSize: 5242880,
          mimeTypes: ["image/webp", "image/jpeg", "image/png"],
          protected: false,
        })
      )
    }
    if (!categories.fields.getByName("is_featured")) {
      categories.fields.add(
        new BoolField({
          name: "is_featured",
        })
      )
    }
    app.save(categories)
  }

  // 4. products: campo is_archived para nunca borrar físicamente productos con historial
  const products = app.findCollectionByNameOrId("products")
  if (products) {
    if (!products.fields.getByName("is_archived")) {
      products.fields.add(
        new BoolField({
          name: "is_archived",
        })
      )
    }
    app.save(products)
  }

  // 5. orders: motivo obligatorio de cancelación
  const orders = app.findCollectionByNameOrId("orders")
  if (orders) {
    if (!orders.fields.getByName("cancel_reason")) {
      orders.fields.add(
        new TextField({
          name: "cancel_reason",
          max: 500,
        })
      )
    }
    app.save(orders)
  }

  // 6. customers: campos de seguimiento ARCO (VUL-07)
  const customers = app.findCollectionByNameOrId("customers")
  if (customers) {
    if (!customers.fields.getByName("arco_status")) {
      customers.fields.add(
        new SelectField({
          name: "arco_status",
          maxSelect: 1,
          values: ["active", "rectified", "anonymized"],
        })
      )
    }
    if (!customers.fields.getByName("arco_notes")) {
      customers.fields.add(
        new TextField({
          name: "arco_notes",
          max: 1000,
        })
      )
    }
    app.save(customers)
  }
}, (app) => {
  try {
    const col = app.findCollectionByNameOrId("admin_users")
    if (col) app.delete(col)
  } catch (_) {}
})
