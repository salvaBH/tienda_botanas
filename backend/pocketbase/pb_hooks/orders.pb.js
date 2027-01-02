/// <reference path="../pb_data/types.d.ts" />

/**
 * Endpoints públicos seguros de Tienda Mexicanitos (Fase 2):
 * - GET  /api/mexicanitos/catalog -> Catálogo activo (categorías, productos, variantes, imágenes y config pública)
 * - POST /api/mexicanitos/orders  -> Registro seguro de pedidos con validación en servidor,
 *                                    folio único diario MXT-YYYYMMDD-XXXX, idempotencia y privacidad.
 */

// ---------------------------------------------------------------------------
// GET /api/mexicanitos/catalog
// ---------------------------------------------------------------------------
routerAdd("GET", "/api/mexicanitos/catalog", (e) => {
  try {
    const categories = e.app.findRecordsByFilter(
      "categories",
      "is_active = true",
      "display_order",
      100,
      0
    )

    const products = e.app.findRecordsByFilter(
      "products",
      "is_active = true && is_archived != true && catalog_status != 'no_vigente' && catalog_status != 'futura'",
      "popularity_rank",
      500,
      0
    )

    const variants = e.app.findRecordsByFilter(
      "product_variants",
      "is_active = true && availability_status != 'no_vigente' && availability_status != 'futura'",
      "price_cents",
      2000,
      0
    )

    const images = e.app.findRecordsByFilter(
      "product_images",
      "id != ''",
      "display_order",
      2000,
      0
    )

    const catCodeByDbId = {}
    const mappedCategories = categories.map((c) => {
      const codeId = c.getString("code_id") || c.id
      catCodeByDbId[c.id] = codeId
      const catFile = c.getString("image_file")
      const catImgUrl = catFile
        ? `/api/files/categories/${c.id}/${catFile}`
        : c.getString("image_url") || null
      return {
        id: codeId,
        dbId: c.id,
        name: c.getString("name"),
        slug: c.getString("slug"),
        shortTagline: c.getString("short_tagline"),
        description: c.getString("description"),
        imageUrl: catImgUrl,
        displayOrder: c.getInt("display_order"),
        isActive: c.getBool("is_active"),
      }
    })

    const variantsByProdDbId = {}
    for (const v of variants) {
      const pid = v.getString("product_id")
      if (!variantsByProdDbId[pid]) variantsByProdDbId[pid] = []
      variantsByProdDbId[pid].push({
        id: v.getString("code_id") || v.id,
        dbId: v.id,
        productId: pid,
        sku: v.getString("sku"),
        presentation: v.getString("presentation"),
        label: v.getString("label"),
        netContent: v.getFloat("net_content"),
        unit: v.getString("unit"),
        priceCents: v.getInt("price_cents"),
        availabilityStatus: v.getString("availability_status") || "available",
        isActive: v.getBool("is_active"),
      })
    }

    const imagesByProdDbId = {}
    for (const img of images) {
      const pid = img.getString("product_id")
      if (!imagesByProdDbId[pid]) imagesByProdDbId[pid] = []
      const fileName = img.getString("image_file")
      const resolvedUrl = fileName
        ? `/api/files/product_images/${img.id}/${fileName}`
        : img.getString("image_url")
      if (!resolvedUrl) continue
      imagesByProdDbId[pid].push({
        id: img.id,
        url: resolvedUrl,
        altText: img.getString("alt_text"),
        displayOrder: img.getInt("display_order"),
        isPrimary: img.getBool("is_primary"),
      })
    }

    const mappedProducts = products.map((p) => {
      const prodCodeId = p.getString("code_id") || p.id
      const catDbId = p.getString("category_id")
      const prodVariants = (variantsByProdDbId[p.id] || []).map((v) => ({
        ...v,
        productId: prodCodeId,
      }))
      const prodImages = imagesByProdDbId[p.id] || []
      return {
        id: prodCodeId,
        dbId: p.id,
        categoryId: catCodeByDbId[catDbId] || catDbId,
        name: p.getString("name"),
        slug: p.getString("slug"),
        shortDescription: p.getString("short_description"),
        description: p.getString("description"),
        ingredients: p.getString("ingredients") || null,
        allergens: p.getString("allergens") || null,
        nutritionalInformation: p.getString("nutritional_information") || null,
        badge: p.getString("badge") || null,
        isFeatured: p.getBool("is_featured"),
        isNew: p.getBool("is_new"),
        popularityRank: p.getInt("popularity_rank"),
        isActive: p.getBool("is_active"),
        hasOfficialPhoto: p.getBool("has_official_photo"),
        images: prodImages,
        variants: prodVariants,
      }
    })

    let publicSettings = null
    try {
      const setRec = e.app.findFirstRecordByFilter(
        "store_settings",
        "setting_key = {:k} && is_public = true",
        { k: "public_store_config" }
      )
      if (setRec) {
        publicSettings = setRec.get("setting_value")
      }
    } catch (_) {}

    return e.json(200, {
      categories: mappedCategories,
      products: mappedProducts,
      settings: publicSettings,
    })
  } catch (err) {
    return e.json(500, {
      code: "CATALOG_LOAD_ERROR",
      message: "No fue posible consultar el catálogo en este momento.",
    })
  }
})

// ---------------------------------------------------------------------------
// POST /api/mexicanitos/orders
// ---------------------------------------------------------------------------
routerAdd("POST", "/api/mexicanitos/orders", (e) => {
  const RATE_WINDOW_MS = 10 * 60 * 1000
  const RATE_MAX_REQUESTS = 20

  // Helper de fecha YYYYMMDD en hora oficial de Ciudad de México (UTC-6 sin horario de verano)
  const getMexicoDateKey = (nowDate) => {
    const mxMs = nowDate.getTime() - 6 * 60 * 60 * 1000
    const mx = new Date(mxMs)
    const y = mx.getUTCFullYear()
    const m = String(mx.getUTCMonth() + 1).padStart(2, "0")
    const d = String(mx.getUTCDate()).padStart(2, "0")
    return `${y}${m}${d}`
  }

  const normalizeMxPhone = (raw) => {
    const trimmed = String(raw || "").trim()
    let digits = trimmed.replace(/\D/g, "")
    if (digits.length === 12 && digits.startsWith("52")) {
      digits = digits.slice(2)
    } else if (digits.length === 13 && digits.startsWith("521")) {
      digits = digits.slice(3)
    }
    if (digits.length !== 10) {
      return { valid: false, normalized: "", formatted: "" }
    }
    return {
      valid: true,
      normalized: `+52${digits}`,
      formatted: `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6)}`,
    }
  }

  const isValidOptionalEmail = (raw) => {
    const cleaned = String(raw || "").trim()
    if (!cleaned) return { valid: true, cleaned: "" }
    if (cleaned.length > 160) return { valid: false, cleaned }
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
    return { valid: re.test(cleaned), cleaned }
  }

  const buildOrderResponse = (orderRec, itemRecs, extra) => ({
    folio: orderRec.getString("order_number"),
    createdAtIso: orderRec.getString("created") || new Date().toISOString(),
    captureMode: orderRec.getString("capture_mode"),
    sellerName: orderRec.getString("seller_name") || undefined,
    customerName: orderRec.getString("customer_name_snapshot"),
    customerPhoneNormalized: orderRec.getString("customer_phone_snapshot") || "",
    customerEmail: orderRec.getString("customer_email_snapshot") || undefined,
    customerNotes: orderRec.getString("customer_notes") || undefined,
    deliveryMethod: orderRec.getString("delivery_method"),
    deliveryDate: orderRec.getString("delivery_date") || undefined,
    productionDate: orderRec.getString("production_date") || undefined,
    expiresAtIso: orderRec.getString("expires_at") || undefined,
    notificationChannel: orderRec.getString("notification_channel") || undefined,
    orderStatus: orderRec.getString("order_status"),
    paymentStatus: orderRec.getString("payment_status"),
    subtotalCents: orderRec.getInt("subtotal_cents"),
    discountCents: orderRec.getInt("discount_cents"),
    totalCents: orderRec.getInt("total_cents"),
    items: itemRecs.map((it) => ({
      productId: it.getString("product_id"),
      variantId: it.getString("variant_id"),
      productName: it.getString("product_name_snapshot"),
      presentation: it.getString("presentation_snapshot"),
      sku: it.getString("sku_snapshot"),
      unitPriceCents: it.getInt("unit_price_cents"),
      quantity: it.getInt("quantity"),
      lineTotalCents: it.getInt("line_total_cents"),
    })),
    isPhase1Preview: false,
    ...(extra || {}),
  })

  // 1. Límite de frecuencia por IP real detrás de Caddy (VUL-02)
  const resolveClientIp = (reqEvent) => {
    const directIp = String(reqEvent.realIP() || "").trim()
    const isProxySource =
      !directIp ||
      directIp === "127.0.0.1" ||
      directIp === "::1" ||
      directIp.startsWith("172.") ||
      directIp.startsWith("10.")
    if (isProxySource) {
      try {
        const info = reqEvent.requestInfo()
        const xffInfo = info && info.headers ? String(info.headers["x_forwarded_for"] || "").trim() : ""
        const xffRaw =
          xffInfo ||
          (reqEvent.request && reqEvent.request.header
            ? String(reqEvent.request.header.get("X-Forwarded-For") || "").trim()
            : "")
        if (xffRaw) {
          const firstIp = xffRaw.split(",")[0].trim()
          if (firstIp) return firstIp
        }
      } catch (_) {}
    }
    return directIp || "unknown"
  }

  try {
    const clientIp = resolveClientIp(e)
    const isE2eLoopback =
      (clientIp === "127.0.0.1" || clientIp === "::1") &&
      typeof $os !== "undefined" &&
      typeof $os.getenv === "function" &&
      $os.getenv("MXT_E2E_MODE") === "1"
    const effectiveRateMax = isE2eLoopback ? 200 : RATE_MAX_REQUESTS
    const storeKey = "mxt_order_rl_" + clientIp
    const nowMs = Date.now()
    let hits = e.app.store().get(storeKey)
    if (!Array.isArray(hits)) hits = []
    hits = hits.filter((ts) => nowMs - ts < RATE_WINDOW_MS)
    if (hits.length >= effectiveRateMax) {
      return e.json(429, {
        code: "RATE_LIMITED",
        message:
          "Has realizado demasiados intentos en poco tiempo. Espera unos minutos antes de intentar de nuevo.",
      })
    }
    hits.push(nowMs)
    e.app.store().set(storeKey, hits)
  } catch (_) {
    // Continuar si el almacén temporal no está disponible
  }

  // 2. Leer y validar el cuerpo de la solicitud
  let body = {}
  try {
    const info = e.requestInfo()
    body = info.body || {}
  } catch (_) {
    return e.json(400, {
      code: "INVALID_JSON",
      message: "La solicitud no tiene un formato válido.",
    })
  }

  // PI-MXT-003: el canal público de tienda siempre registra como cliente directo.
  // Las ventas a nombre del comprador se registran exclusivamente autenticadas en /api/mexicanitos/admin/direct-orders.
  const captureMode = "cliente"
  const sellerName = ""
  const customerName = String(body.customerName || "").trim()
  const customerPhoneRaw = String(body.customerPhone || "").trim()
  const customerEmailRaw = String(body.customerEmail || "").trim()
  const customerNotes = String(body.customerNotes || "").trim()
  const deliveryDateRaw = String(body.deliveryDate || "").trim()
  const productionDateRaw = String(body.productionDate || "").trim()
  const confirmedByCustomer = body.confirmedByCustomer === true
  const privacyAccepted = body.privacyAccepted === true
  const marketingConsent = body.marketingConsent === true
  const acceptPriceChanges = body.acceptPriceChanges === true
  const idempotencyKey = String(body.idempotencyKey || "").trim()
  const rawItems = Array.isArray(body.items) ? body.items : []

  const dateRe = /^\d{4}-\d{2}-\d{2}$/
  const deliveryDate = dateRe.test(deliveryDateRaw) ? deliveryDateRaw : ""
  const productionDate = dateRe.test(productionDateRaw) ? productionDateRaw : ""

  const fieldErrors = {}
  if (!customerName) {
    fieldErrors.customerName = "Ingresa el nombre del cliente."
  } else if (customerName.length > 120) {
    fieldErrors.customerName = "El nombre no debe exceder 120 caracteres."
  }

  if (sellerName.length > 100) {
    fieldErrors.sellerName = "El nombre del vendedor no debe exceder 100 caracteres."
  }

  // PI-MXT-010: al menos un medio de contacto obligatorio (#celular y/o correo electrónico)
  const phone = customerPhoneRaw
    ? normalizeMxPhone(customerPhoneRaw)
    : { valid: false, normalized: "", formatted: "" }
  if (customerPhoneRaw && !phone.valid) {
    fieldErrors.customerPhone =
      "El celular debe tener exactamente 10 dígitos de México (ej. 55 1234 5678 o +52 55 1234 5678)."
  }

  const email = isValidOptionalEmail(customerEmailRaw)
  if (!email.valid) {
    fieldErrors.customerEmail = "Verifica el formato del correo electrónico."
  }

  const hasValidPhone = Boolean(customerPhoneRaw && phone.valid)
  const hasValidEmail = Boolean(email.cleaned && email.valid)
  if (!hasValidPhone && !hasValidEmail && !fieldErrors.customerPhone && !fieldErrors.customerEmail) {
    fieldErrors.customerPhone =
      "Registra al menos un medio de contacto: número celular (10 dígitos) o correo electrónico."
    fieldErrors.customerEmail =
      "Registra correo electrónico o número celular para confirmar tu pedido."
  }

  if (customerNotes.length > 500) {
    fieldErrors.customerNotes = "Los comentarios no deben exceder 500 caracteres."
  }

  if (!privacyAccepted) {
    fieldErrors.privacyAccepted =
      "Debes aceptar el Aviso de privacidad para registrar tu pedido."
  }

  if (idempotencyKey.length < 8 || idempotencyKey.length > 120) {
    return e.json(400, {
      code: "INVALID_IDEMPOTENCY_KEY",
      message: "Falta la llave de protección anti-duplicados del pedido.",
    })
  }

  if (rawItems.length === 0) {
    return e.json(400, {
      code: "EMPTY_CART",
      message: "Tu carrito está vacío. Agrega al menos un producto para registrar un pedido.",
    })
  }

  if (rawItems.length > 50) {
    return e.json(400, {
      code: "TOO_MANY_ITEMS",
      message: "El pedido supera el máximo de 50 partidas permitidas por solicitud.",
    })
  }

  if (Object.keys(fieldErrors).length > 0) {
    return e.json(400, {
      code: "VALIDATION_ERROR",
      message: "Revisa los campos marcados antes de confirmar tu pedido.",
      fieldErrors,
    })
  }

  // 2b. Límite adicional por medio de contacto normalizado (celular o correo)
  try {
    const contactId = hasValidPhone ? phone.normalized : email.cleaned.toLowerCase()
    const contactKey = "mxt_order_contact_rl_" + contactId
    const nowContactMs = Date.now()
    let contactHits = e.app.store().get(contactKey)
    if (!Array.isArray(contactHits)) contactHits = []
    contactHits = contactHits.filter((ts) => nowContactMs - ts < RATE_WINDOW_MS)
    if (contactHits.length >= 15) {
      return e.json(429, {
        code: "RATE_LIMITED",
        message:
          "Se han registrado demasiados pedidos recientes con este medio de contacto. Espera unos minutos antes de intentar de nuevo.",
      })
    }
    contactHits.push(nowContactMs)
    e.app.store().set(contactKey, contactHits)
  } catch (_) {}

  // 3. Verificar idempotencia antes de abrir transacción (evita duplicados en doble clic / reintento)
  try {
    const existingOrder = e.app.findFirstRecordByFilter(
      "orders",
      "idempotency_key = {:key}",
      { key: idempotencyKey }
    )
    if (existingOrder) {
      const existingItems = e.app.findRecordsByFilter(
        "order_items",
        "order_id = {:oid}",
        "created",
        100,
        0,
        { oid: existingOrder.id }
      )
      return e.json(200, {
        deduplicated: true,
        order: buildOrderResponse(existingOrder, existingItems),
      })
    }
  } catch (_) {
    // No existe todavía; continuar
  }

  // 4. Consolidar cantidades por variante/SKU si llegaron repetidas
  const consolidated = []
  const byLookup = {}
  for (const raw of rawItems) {
    const variantCode = String(raw.variantId || "").trim()
    const sku = String(raw.sku || "").trim()
    const qty = Number(raw.quantity)
    const expectedPrice =
      typeof raw.expectedUnitPriceCents === "number" &&
      Number.isInteger(raw.expectedUnitPriceCents)
        ? raw.expectedUnitPriceCents
        : null

    if ((!variantCode && !sku) || !Number.isInteger(qty) || qty < 1 || qty > 99) {
      return e.json(400, {
        code: "INVALID_ITEM",
        message: "Uno de los productos o cantidades del pedido no es válido.",
      })
    }

    const key = sku || variantCode
    if (byLookup[key]) {
      byLookup[key].quantity = Math.min(99, byLookup[key].quantity + qty)
    } else {
      const entry = { variantCode, sku, quantity: qty, expectedPrice }
      byLookup[key] = entry
      consolidated.push(entry)
    }
  }

  // 5. Ejecutar validación de catálogo, folio consecutivo y guardado en una transacción atómica
  let txErrorResponse = null
  let createdOrderPayload = null
  let wasDeduplicated = false

  try {
    e.app.runInTransaction((txApp) => {
      // Re-verificar idempotencia dentro de la transacción para solicitudes simultáneas
      try {
        const dupOrder = txApp.findFirstRecordByFilter(
          "orders",
          "idempotency_key = {:key}",
          { key: idempotencyKey }
        )
        if (dupOrder) {
          const dupItems = txApp.findRecordsByFilter(
            "order_items",
            "order_id = {:oid}",
            "created",
            100,
            0,
            { oid: dupOrder.id }
          )
          createdOrderPayload = buildOrderResponse(dupOrder, dupItems)
          wasDeduplicated = true
          return
        }
      } catch (_) {}

      const unavailableItems = []
      const priceChanges = []
      const validatedLines = []
      let subtotalCents = 0

      for (const item of consolidated) {
        let varRec = null
        try {
          if (item.sku) {
            varRec = txApp.findFirstRecordByFilter(
              "product_variants",
              "sku = {:sku}",
              { sku: item.sku }
            )
          }
          if (!varRec && item.variantCode) {
            varRec = txApp.findFirstRecordByFilter(
              "product_variants",
              "code_id = {:cid} || id = {:cid}",
              { cid: item.variantCode }
            )
          }
        } catch (_) {}

        if (!varRec || !varRec.getBool("is_active")) {
          unavailableItems.push({
            sku: item.sku || item.variantCode,
            reason: "Presentación no encontrada o descontinuada.",
          })
          continue
        }

        let prodRec = null
        try {
          prodRec = txApp.findRecordById("products", varRec.getString("product_id"))
        } catch (_) {}

        if (!prodRec || !prodRec.getBool("is_active")) {
          unavailableItems.push({
            sku: varRec.getString("sku"),
            productName: prodRec ? prodRec.getString("name") : item.variantCode,
            reason: "Producto temporalmente no disponible.",
          })
          continue
        }

        const availStatus = varRec.getString("availability_status")
        if (availStatus !== "available") {
          unavailableItems.push({
            sku: varRec.getString("sku"),
            productName: prodRec.getString("name"),
            presentation: varRec.getString("label"),
            reason:
              availStatus === "out_of_stock"
                ? "Producto agotado."
                : "Temporalmente no disponible.",
          })
          continue
        }

        const serverUnitPriceCents = varRec.getInt("price_cents")
        if (
          item.expectedPrice !== null &&
          item.expectedPrice !== serverUnitPriceCents
        ) {
          priceChanges.push({
            sku: varRec.getString("sku"),
            productName: prodRec.getString("name"),
            presentation: varRec.getString("label"),
            previousPriceCents: item.expectedPrice,
            currentPriceCents: serverUnitPriceCents,
          })
        }

        const lineTotalCents = serverUnitPriceCents * item.quantity
        subtotalCents += lineTotalCents

        validatedLines.push({
          prodRec,
          varRec,
          quantity: item.quantity,
          unitPriceCents: serverUnitPriceCents,
          lineTotalCents,
        })
      }

      if (unavailableItems.length > 0) {
        txErrorResponse = {
          status: 409,
          body: {
            code: "PRODUCT_UNAVAILABLE",
            message:
              "Uno o más productos de tu carrito ya no están disponibles. Revisa tu carrito antes de continuar.",
            unavailableItems,
          },
        }
        throw new Error("ABORT_TX")
      }

      if (priceChanges.length > 0 && !acceptPriceChanges) {
        txErrorResponse = {
          status: 409,
          body: {
            code: "PRICE_CHANGED",
            message:
              "El precio de uno o más productos cambió recientemente. Revisa los precios actualizados y confirma si deseas continuar.",
            priceChanges,
            updatedSubtotalCents: subtotalCents,
          },
        }
        throw new Error("ABORT_TX")
      }

      const now = new Date()
      const nowIso = now.toISOString()
      const expiresAtIso = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString()
      const emailNormalized = hasValidEmail ? email.cleaned.toLowerCase() : ""
      const initialOrderStatus = confirmedByCustomer ? "Confirmado" : "Pendiente de confirmación"
      const notificationChannel =
        hasValidPhone && hasValidEmail
          ? "email+whatsapp"
          : hasValidEmail
            ? "email"
            : "whatsapp"

      // Asociar cliente por celular normalizado o correo normalizado sin sobrescribir datos previos
      const customersCol = txApp.findCollectionByNameOrId("customers")
      let customerRec = null
      if (hasValidPhone) {
        try {
          customerRec = txApp.findFirstRecordByFilter(
            "customers",
            "phone_normalized = {:phone}",
            { phone: phone.normalized }
          )
        } catch (_) {}
      }
      if (!customerRec && emailNormalized) {
        try {
          customerRec = txApp.findFirstRecordByFilter(
            "customers",
            "email_normalized = {:em}",
            { em: emailNormalized }
          )
        } catch (_) {}
      }

      if (!customerRec) {
        customerRec = new Record(customersCol)
        customerRec.set("full_name", customerName)
        customerRec.set("phone_normalized", hasValidPhone ? phone.normalized : "")
        customerRec.set("phone_formatted", hasValidPhone ? phone.formatted : "")
        if (hasValidEmail) {
          customerRec.set("email", email.cleaned)
          customerRec.set("email_normalized", emailNormalized)
        }
        customerRec.set("marketing_consent", marketingConsent)
        customerRec.set("orders_count", 1)
        customerRec.set("first_order_at", nowIso)
        customerRec.set("last_order_at", nowIso)
        txApp.save(customerRec)
      } else {
        // No sobrescribir datos existentes; solo completar contacto faltante si estaba vacío
        customerRec.set("orders_count", customerRec.getInt("orders_count") + 1)
        customerRec.set("last_order_at", nowIso)
        if (hasValidPhone && !customerRec.getString("phone_normalized")) {
          customerRec.set("phone_normalized", phone.normalized)
          customerRec.set("phone_formatted", phone.formatted)
        }
        if (hasValidEmail && !customerRec.getString("email_normalized")) {
          customerRec.set("email", email.cleaned)
          customerRec.set("email_normalized", emailNormalized)
        }
        if (marketingConsent && !customerRec.getBool("marketing_consent")) {
          customerRec.set("marketing_consent", true)
        }
        txApp.save(customerRec)
      }

      // Generar folio consecutivo diario atómico: MXT-YYYYMMDD-0001
      const dateKey = getMexicoDateKey(now)
      const countersCol = txApp.findCollectionByNameOrId("order_counters")
      let counterRec = null
      try {
        counterRec = txApp.findFirstRecordByFilter(
          "order_counters",
          "date_key = {:dk}",
          { dk: dateKey }
        )
      } catch (_) {}

      let nextSeq = 1
      if (!counterRec) {
        counterRec = new Record(countersCol)
        counterRec.set("date_key", dateKey)
        counterRec.set("last_seq", 1)
        txApp.save(counterRec)
      } else {
        nextSeq = counterRec.getInt("last_seq") + 1
        counterRec.set("last_seq", nextSeq)
        txApp.save(counterRec)
      }

      const orderNumber = `MXT-${dateKey}-${String(nextSeq).padStart(4, "0")}`
      const rawEditToken = $security.randomString(40)
      const editTokenHash = $security.sha256(rawEditToken)

      // Crear pedido
      const ordersCol = txApp.findCollectionByNameOrId("orders")
      const orderRec = new Record(ordersCol)
      orderRec.set("order_number", orderNumber)
      orderRec.set("customer_id", customerRec.id)
      orderRec.set("capture_mode", captureMode)
      orderRec.set("order_origin", "storefront")
      orderRec.set("on_behalf_of_customer", false)
      orderRec.set("seller_name", sellerName)
      orderRec.set("customer_name_snapshot", customerName)
      orderRec.set("customer_phone_snapshot", hasValidPhone ? phone.formatted : "")
      orderRec.set("customer_email_snapshot", hasValidEmail ? email.cleaned : "")
      orderRec.set("subtotal_cents", subtotalCents)
      orderRec.set("discount_cents", 0)
      orderRec.set("delivery_cost_cents", 0)
      orderRec.set("total_cents", subtotalCents)
      orderRec.set("currency", "MXN")
      orderRec.set("order_status", initialOrderStatus)
      orderRec.set("payment_status", "Pendiente")
      orderRec.set("delivery_method", "Entrega por acordar")
      orderRec.set("delivery_date", deliveryDate)
      orderRec.set("production_date", productionDate)
      orderRec.set("edit_token_hash", editTokenHash)
      orderRec.set("expires_at", expiresAtIso)
      orderRec.set("notification_channel", notificationChannel)
      orderRec.set("customer_notes", customerNotes)
      orderRec.set("internal_notes", "")
      orderRec.set("idempotency_key", idempotencyKey)
      txApp.save(orderRec)

      // Guardar partidas con snapshot inmutable
      const itemsCol = txApp.findCollectionByNameOrId("order_items")
      const savedItemRecs = []
      for (const line of validatedLines) {
        const itemRec = new Record(itemsCol)
        itemRec.set("order_id", orderRec.id)
        itemRec.set("product_id", line.prodRec.id)
        itemRec.set("variant_id", line.varRec.id)
        itemRec.set("product_name_snapshot", line.prodRec.getString("name"))
        itemRec.set("presentation_snapshot", line.varRec.getString("label"))
        itemRec.set("sku_snapshot", line.varRec.getString("sku"))
        itemRec.set("unit_price_cents", line.unitPriceCents)
        itemRec.set("quantity", line.quantity)
        itemRec.set("line_total_cents", line.lineTotalCents)
        txApp.save(itemRec)
        savedItemRecs.push(itemRec)
      }

      // Historial de estado inicial
      const historyCol = txApp.findCollectionByNameOrId("order_status_history")
      const historyRec = new Record(historyCol)
      historyRec.set("order_id", orderRec.id)
      historyRec.set("previous_status", "")
      historyRec.set("new_status", initialOrderStatus)
      historyRec.set(
        "changed_by",
        captureMode === "vendedor"
          ? `vendedor:${sellerName || "sin_nombre"}`
          : "cliente_web"
      )
      historyRec.set(
        "notes",
        confirmedByCustomer
          ? "Pedido confirmado por el comprador desde Tienda Mexicanitos."
          : "Pedido registrado desde Tienda Mexicanitos."
      )
      txApp.save(historyRec)

      // Consentimientos de privacidad
      const consentsCol = txApp.findCollectionByNameOrId("privacy_consents")
      const privacyRec = new Record(consentsCol)
      privacyRec.set("customer_id", customerRec.id)
      privacyRec.set("order_id", orderRec.id)
      privacyRec.set("privacy_notice_version", "v1.0-borrador")
      privacyRec.set("consent_type", "privacy_notice")
      privacyRec.set("consent_given", true)
      txApp.save(privacyRec)

      if (marketingConsent) {
        const mktRec = new Record(consentsCol)
        mktRec.set("customer_id", customerRec.id)
        mktRec.set("order_id", orderRec.id)
        mktRec.set("privacy_notice_version", "v1.0-borrador")
        mktRec.set("consent_type", "marketing")
        mktRec.set("consent_given", true)
        txApp.save(mktRec)
      }

      // Auditoría
      const auditCol = txApp.findCollectionByNameOrId("audit_logs")
      const auditRec = new Record(auditCol)
      auditRec.set(
        "actor",
        captureMode === "vendedor"
          ? `vendedor:${sellerName || "sin_nombre"}`
          : "cliente_web"
      )
      auditRec.set("entity_type", "order")
      auditRec.set("entity_id", orderRec.id)
      auditRec.set("action", "created")
      auditRec.set(
        "change_summary",
        `Pedido ${orderNumber} creado (${initialOrderStatus}) con ${savedItemRecs.length} partidas por ${subtotalCents} centavos MXN.`
      )
      txApp.save(auditRec)

      createdOrderPayload = buildOrderResponse(orderRec, savedItemRecs, {
        editToken: rawEditToken,
        orderId: orderRec.id,
      })
    })
  } catch (err) {
    if (txErrorResponse) {
      return e.json(txErrorResponse.status, txErrorResponse.body)
    }
    return e.json(500, {
      code: "ORDER_SAVE_ERROR",
      message:
        "Ocurrió un error al registrar tu pedido. Tus productos siguen en tu carrito; intenta nuevamente.",
    })
  }

  // 6. Notificación automática por correo vía SMTP nativo de PocketBase (costo cero, no bloqueante)
  let emailNotificationStatus = "skipped"
  if (!wasDeduplicated && hasValidEmail && createdOrderPayload && createdOrderPayload.orderId) {
    try {
      const smtpSettings = e.app.settings().smtp
      const notifCol = e.app.findCollectionByNameOrId("notifications")
      const notifRec = new Record(notifCol)
      notifRec.set("order_id", createdOrderPayload.orderId)
      notifRec.set("notification_type", "order_confirmation_email")
      notifRec.set("recipient", email.cleaned)

      if (smtpSettings && smtpSettings.enabled) {
        const formatMxn = (c) => `$${(Number(c || 0) / 100).toFixed(2)} MXN`
        const rowsHtml = (createdOrderPayload.items || [])
          .map(
            (it) =>
              `<tr><td style="padding:6px 8px;border-bottom:1px solid #eee;">${it.productName} (${it.presentation})</td><td style="padding:6px 8px;text-align:center;border-bottom:1px solid #eee;">${it.quantity}</td><td style="padding:6px 8px;text-align:right;border-bottom:1px solid #eee;">${formatMxn(it.unitPriceCents)}</td><td style="padding:6px 8px;text-align:right;border-bottom:1px solid #eee;">${formatMxn(it.lineTotalCents)}</td></tr>`
          )
          .join("")
        const appBase = String(e.app.settings().meta.appURL || "https://mexicanitos.mx").replace(/\/$/, "")
        const manageUrl = `${appBase}/mi-pedido?token=${createdOrderPayload.editToken}`
        const senderAddr = e.app.settings().meta.senderAddress || "info@mexicanitos.mx"
        const senderName = e.app.settings().meta.senderName || "Mexicanitos de Autor"

        const message = new MailerMessage({
          from: { address: senderAddr, name: senderName },
          to: [{ address: email.cleaned, name: customerName }],
          subject: `Confirmación de tu pedido ${createdOrderPayload.folio} — Mexicanitos de Autor`,
          html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a1a1a;">
            <h2 style="color:#8E6F36;">¡Gracias por elegir Mexicanitos de Autor!</h2>
            <p>Hola <strong>${customerName}</strong>, hemos registrado tu pedido con folio <strong>${createdOrderPayload.folio}</strong> (Estatus: <strong>${createdOrderPayload.orderStatus}</strong>).</p>
            <table style="width:100%;border-collapse:collapse;font-size:13px;margin:16px 0;">
              <thead><tr style="background:#f5efe3;"><th style="text-align:left;padding:6px 8px;">Producto</th><th style="padding:6px 8px;">Cant.</th><th style="text-align:right;padding:6px 8px;">Precio</th><th style="text-align:right;padding:6px 8px;">Importe</th></tr></thead>
              <tbody>${rowsHtml}</tbody>
              <tfoot><tr><td colspan="3" style="padding:8px;text-align:right;font-weight:bold;">Total</td><td style="padding:8px;text-align:right;font-weight:bold;color:#8E6F36;">${formatMxn(createdOrderPayload.totalCents)}</td></tr></tfoot>
            </table>
            <p style="font-size:13px;">Puedes consultar o modificar tu pedido mientras no entre a producción usando tu enlace temporal:<br/><a href="${manageUrl}">${manageUrl}</a></p>
            <p style="font-size:12px;color:#666;">WhatsApp oficial: 55-6532-1911 · info@mexicanitos.mx</p>
          </div>`,
        })
        try {
          e.app.newMailClient().send(message)
          emailNotificationStatus = "sent"
          notifRec.set("status", "sent")
          notifRec.set("attempts", 1)
        } catch (_) {
          emailNotificationStatus = "failed"
          notifRec.set("status", "failed")
          notifRec.set("attempts", 1)
        }
      } else {
        emailNotificationStatus = "skipped"
        notifRec.set("status", "skipped")
        notifRec.set("attempts", 0)
      }
      e.app.save(notifRec)
    } catch (_) {}
  }

  if (createdOrderPayload) {
    createdOrderPayload.emailNotificationStatus = emailNotificationStatus
    delete createdOrderPayload.orderId
  }

  return e.json(wasDeduplicated ? 200 : 201, {
    deduplicated: wasDeduplicated,
    order: createdOrderPayload,
  })
})

// ---------------------------------------------------------------------------
// POST /api/mexicanitos/orders/manage/verify  (PI-MXT-010: Acceso seguro por token temporal)
// ---------------------------------------------------------------------------
routerAdd("POST", "/api/mexicanitos/orders/manage/verify", (e) => {
  let body = {}
  try {
    body = e.requestInfo().body || {}
  } catch (_) {
    return e.json(400, { code: "INVALID_JSON", message: "Solicitud inválida." })
  }

  const token = String(body.token || "").trim()
  const contactInput = String(body.contact || "").trim()
  if (token.length < 16 || !contactInput) {
    return e.json(400, {
      code: "MISSING_CREDENTIALS",
      message: "Proporciona el enlace/token del pedido y tu correo o últimos 4 dígitos del celular.",
    })
  }

  const tokenHash = $security.sha256(token)
  let orderRec = null
  try {
    orderRec = e.app.findFirstRecordByFilter("orders", "edit_token_hash = {:h}", { h: tokenHash })
  } catch (_) {
    return e.json(404, {
      code: "ORDER_NOT_FOUND",
      message: "No encontramos un pedido válido con ese enlace temporal.",
    })
  }

  const matchesContact = (rec, rawContact) => {
    const cleaned = String(rawContact || "").trim().toLowerCase()
    const orderEmail = rec.getString("customer_email_snapshot").trim().toLowerCase()
    if (orderEmail && cleaned === orderEmail) return true
    const inputDigits = cleaned.replace(/\D/g, "")
    const orderDigits = rec.getString("customer_phone_snapshot").replace(/\D/g, "")
    if (orderDigits && inputDigits.length >= 4) {
      if (orderDigits.endsWith(inputDigits) || inputDigits.endsWith(orderDigits)) return true
    }
    return false
  }

  if (!matchesContact(orderRec, contactInput)) {
    return e.json(403, {
      code: "CONTACT_MISMATCH",
      message: "El correo o celular no coincide con el pedido registrado.",
    })
  }

  const items = e.app.findRecordsByFilter("order_items", "order_id = {:oid}", "created", 100, 0, {
    oid: orderRec.id,
  })
  const st = orderRec.getString("order_status")
  const canEdit = st === "Pendiente de confirmación" || st === "Confirmado"
  const lockReason = canEdit
    ? ""
    : st === "Caducado"
      ? "Este pedido caducó tras superar los 7 días sin confirmación."
      : `Este pedido ya se encuentra en estatus "${st}" y no puede modificarse en línea.`

  return e.json(200, {
    canEdit,
    lockReason,
    order: {
      folio: orderRec.getString("order_number"),
      createdAtIso: orderRec.getString("created"),
      expiresAtIso: orderRec.getString("expires_at") || undefined,
      customerName: orderRec.getString("customer_name_snapshot"),
      customerPhoneNormalized: orderRec.getString("customer_phone_snapshot") || "",
      customerEmail: orderRec.getString("customer_email_snapshot") || undefined,
      customerNotes: orderRec.getString("customer_notes") || "",
      deliveryMethod: orderRec.getString("delivery_method"),
      deliveryDate: orderRec.getString("delivery_date") || undefined,
      orderStatus: st,
      paymentStatus: orderRec.getString("payment_status"),
      subtotalCents: orderRec.getInt("subtotal_cents"),
      discountCents: orderRec.getInt("discount_cents"),
      totalCents: orderRec.getInt("total_cents"),
      items: items.map((it) => ({
        id: it.id,
        productId: it.getString("product_id"),
        variantId: it.getString("variant_id"),
        productName: it.getString("product_name_snapshot"),
        presentation: it.getString("presentation_snapshot"),
        sku: it.getString("sku_snapshot"),
        unitPriceCents: it.getInt("unit_price_cents"),
        quantity: it.getInt("quantity"),
        lineTotalCents: it.getInt("line_total_cents"),
      })),
    },
  })
})

// ---------------------------------------------------------------------------
// PATCH /api/mexicanitos/orders/manage  (PI-MXT-010: Modificar pedido antes de Orden Producción PT)
// ---------------------------------------------------------------------------
routerAdd("PATCH", "/api/mexicanitos/orders/manage", (e) => {
  let body = {}
  try {
    body = e.requestInfo().body || {}
  } catch (_) {
    return e.json(400, { code: "INVALID_JSON", message: "Solicitud inválida." })
  }

  const token = String(body.token || "").trim()
  const contactInput = String(body.contact || "").trim()
  const rawItems = Array.isArray(body.items) ? body.items : []
  const customerNotes =
    body.customerNotes !== undefined ? String(body.customerNotes || "").trim().slice(0, 500) : null

  if (token.length < 16 || !contactInput) {
    return e.json(400, { code: "MISSING_CREDENTIALS", message: "Faltan datos de verificación." })
  }
  if (rawItems.length === 0 || rawItems.length > 50) {
    return e.json(400, {
      code: "INVALID_ITEMS",
      message: "El pedido debe conservar entre 1 y 50 productos.",
    })
  }

  const tokenHash = $security.sha256(token)
  let orderRec = null
  try {
    orderRec = e.app.findFirstRecordByFilter("orders", "edit_token_hash = {:h}", { h: tokenHash })
  } catch (_) {
    return e.json(404, { code: "ORDER_NOT_FOUND", message: "Enlace temporal no encontrado." })
  }

  const cleanedContact = contactInput.toLowerCase()
  const orderEmail = orderRec.getString("customer_email_snapshot").trim().toLowerCase()
  const inputDigits = cleanedContact.replace(/\D/g, "")
  const orderDigits = orderRec.getString("customer_phone_snapshot").replace(/\D/g, "")
  const okContact =
    (orderEmail && cleanedContact === orderEmail) ||
    (orderDigits && inputDigits.length >= 4 && (orderDigits.endsWith(inputDigits) || inputDigits.endsWith(orderDigits)))

  if (!okContact) {
    return e.json(403, {
      code: "CONTACT_MISMATCH",
      message: "El correo o celular no coincide con el pedido.",
    })
  }

  const currentStatus = orderRec.getString("order_status")
  if (currentStatus !== "Pendiente de confirmación" && currentStatus !== "Confirmado") {
    return e.json(409, {
      code: "ORDER_LOCKED",
      message: `El pedido está en estatus "${currentStatus}" y ya no puede modificarse.`,
    })
  }

  let updatedOrderPayload = null
  let txErr = null

  try {
    e.app.runInTransaction((txApp) => {
      const txOrder = txApp.findRecordById("orders", orderRec.id)
      const txStatus = txOrder.getString("order_status")
      if (txStatus !== "Pendiente de confirmación" && txStatus !== "Confirmado") {
        txErr = {
          status: 409,
          body: {
            code: "ORDER_LOCKED",
            message: `El pedido pasó a "${txStatus}" y ya no puede modificarse.`,
          },
        }
        throw new Error("ABORT_TX")
      }

      const validatedLines = []
      let subtotalCents = 0
      for (const item of rawItems) {
        const sku = String(item.sku || "").trim()
        const variantId = String(item.variantId || "").trim()
        const qty = Number(item.quantity)
        if ((!sku && !variantId) || !Number.isInteger(qty) || qty < 1 || qty > 99) {
          txErr = {
            status: 400,
            body: { code: "INVALID_ITEM", message: "Cantidad o producto no válido." },
          }
          throw new Error("ABORT_TX")
        }

        let varRec = null
        try {
          if (sku) varRec = txApp.findFirstRecordByFilter("product_variants", "sku = {:s}", { s: sku })
          if (!varRec && variantId) {
            varRec = txApp.findFirstRecordByFilter("product_variants", "id = {:v} || code_id = {:v}", {
              v: variantId,
            })
          }
        } catch (_) {}

        if (!varRec || !varRec.getBool("is_active") || varRec.getString("availability_status") !== "available") {
          txErr = {
            status: 409,
            body: {
              code: "PRODUCT_UNAVAILABLE",
              message: `La presentación ${sku || variantId} ya no está disponible.`,
            },
          }
          throw new Error("ABORT_TX")
        }

        const prodRec = txApp.findRecordById("products", varRec.getString("product_id"))
        const unitPrice = varRec.getInt("price_cents")
        const lineTotal = unitPrice * qty
        subtotalCents += lineTotal
        validatedLines.push({ prodRec, varRec, quantity: qty, unitPrice, lineTotal })
      }

      // Reemplazar partidas del pedido dentro de la transacción
      const existingItems = txApp.findRecordsByFilter("order_items", "order_id = {:oid}", "created", 100, 0, {
        oid: txOrder.id,
      })
      for (const oldItem of existingItems) {
        txApp.delete(oldItem)
      }

      const itemsCol = txApp.findCollectionByNameOrId("order_items")
      const newItems = []
      for (const line of validatedLines) {
        const itemRec = new Record(itemsCol)
        itemRec.set("order_id", txOrder.id)
        itemRec.set("product_id", line.prodRec.id)
        itemRec.set("variant_id", line.varRec.id)
        itemRec.set("product_name_snapshot", line.prodRec.getString("name"))
        itemRec.set("presentation_snapshot", line.varRec.getString("label"))
        itemRec.set("sku_snapshot", line.varRec.getString("sku"))
        itemRec.set("unit_price_cents", line.unitPrice)
        itemRec.set("quantity", line.quantity)
        itemRec.set("line_total_cents", line.lineTotal)
        txApp.save(itemRec)
        newItems.push(itemRec)
      }

      const discountCents = txOrder.getInt("discount_cents")
      const deliveryCents = txOrder.getInt("delivery_cost_cents")
      txOrder.set("subtotal_cents", subtotalCents)
      txOrder.set("total_cents", Math.max(0, subtotalCents - discountCents + deliveryCents))
      if (customerNotes !== null) txOrder.set("customer_notes", customerNotes)
      txApp.save(txOrder)

      const histCol = txApp.findCollectionByNameOrId("order_status_history")
      const hist = new Record(histCol)
      hist.set("order_id", txOrder.id)
      hist.set("previous_status", txStatus)
      hist.set("new_status", txStatus)
      hist.set("changed_by", "comprador_token")
      hist.set("notes", `Pedido modificado por el comprador (${newItems.length} partidas).`)
      txApp.save(hist)

      const auditCol = txApp.findCollectionByNameOrId("audit_logs")
      const audit = new Record(auditCol)
      audit.set("actor", "comprador_token")
      audit.set("entity_type", "order")
      audit.set("entity_id", txOrder.getString("order_number"))
      audit.set("action", "buyer_updated")
      audit.set(
        "change_summary",
        `Comprador actualizó pedido ${txOrder.getString("order_number")}: ${newItems.length} partidas, total ${txOrder.getInt("total_cents")} centavos.`
      )
      txApp.save(audit)

      updatedOrderPayload = {
        folio: txOrder.getString("order_number"),
        createdAtIso: txOrder.getString("created"),
        expiresAtIso: txOrder.getString("expires_at") || undefined,
        customerName: txOrder.getString("customer_name_snapshot"),
        customerPhoneNormalized: txOrder.getString("customer_phone_snapshot") || "",
        customerEmail: txOrder.getString("customer_email_snapshot") || undefined,
        customerNotes: txOrder.getString("customer_notes") || "",
        deliveryMethod: txOrder.getString("delivery_method"),
        deliveryDate: txOrder.getString("delivery_date") || undefined,
        orderStatus: txStatus,
        paymentStatus: txOrder.getString("payment_status"),
        subtotalCents: txOrder.getInt("subtotal_cents"),
        discountCents,
        totalCents: txOrder.getInt("total_cents"),
        items: newItems.map((it) => ({
          id: it.id,
          productId: it.getString("product_id"),
          variantId: it.getString("variant_id"),
          productName: it.getString("product_name_snapshot"),
          presentation: it.getString("presentation_snapshot"),
          sku: it.getString("sku_snapshot"),
          unitPriceCents: it.getInt("unit_price_cents"),
          quantity: it.getInt("quantity"),
          lineTotalCents: it.getInt("line_total_cents"),
        })),
      }
    })
  } catch (_) {
    if (txErr) return e.json(txErr.status, txErr.body)
    return e.json(500, {
      code: "ORDER_UPDATE_ERROR",
      message: "No fue posible actualizar tu pedido. Intenta nuevamente.",
    })
  }

  return e.json(200, { canEdit: true, order: updatedOrderPayload })
})

// ---------------------------------------------------------------------------
// CRON diario (00:15 CDMX / 06:15 UTC): Caducar pedidos sin confirmar tras 7 días
// ---------------------------------------------------------------------------
cronAdd("mxt_expire_unconfirmed_orders", "15 6 * * *", () => {
  try {
    const now = new Date()
    const cutoffIso = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().replace("T", " ")
    const nowPb = now.toISOString().replace("T", " ")
    const candidates = $app.findRecordsByFilter(
      "orders",
      "order_status = 'Pendiente de confirmación' && ((expires_at != '' && expires_at <= {:now}) || (expires_at = '' && created <= {:cutoff}))",
      "created",
      500,
      0,
      { now: nowPb, cutoff: cutoffIso }
    )
    if (!candidates || candidates.length === 0) return

    const histCol = $app.findCollectionByNameOrId("order_status_history")
    const auditCol = $app.findCollectionByNameOrId("audit_logs")
    for (const o of candidates) {
      o.set("order_status", "Caducado")
      $app.save(o)

      const h = new Record(histCol)
      h.set("order_id", o.id)
      h.set("previous_status", "Pendiente de confirmación")
      h.set("new_status", "Caducado")
      h.set("changed_by", "system:cron_expiration")
      h.set("notes", "Pedido caducado automáticamente tras 7 días sin confirmación.")
      $app.save(h)

      const a = new Record(auditCol)
      a.set("actor", "system:cron_expiration")
      a.set("entity_type", "order")
      a.set("entity_id", o.getString("order_number"))
      a.set("action", "auto_expired")
      a.set("change_summary", `Pedido ${o.getString("order_number")} caducado tras 7 días sin confirmación.`)
      $app.save(a)
    }
  } catch (_) {}
})
