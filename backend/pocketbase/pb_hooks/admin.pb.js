/// <reference path="../pb_data/types.d.ts" />

/**
 * API segura del Panel Administrativo de Tienda Mexicanitos (Fase 3):
 * - Autenticación unificada (_superusers y admin_users sin registro público).
 * - Control de roles (RBAC) en servidor: `admin` (total) y `operator` (operación).
 * - Auditoría automática en `audit_logs` y trazabilidad de pedidos en `order_status_history`.
 */

// ---------------------------------------------------------------------------
// 1. POST /api/mexicanitos/admin/login (Autenticación segura con rate-limit)
// ---------------------------------------------------------------------------
routerAdd("POST", "/api/mexicanitos/admin/login", (e) => {
  const H = require(`${__hooks}/admin_helpers.js`)

  // Rate limit básico anti fuerza bruta (15 intentos / 10 min por IP)
  try {
    const info = e.requestInfo()
    const xff = info && info.headers ? String(info.headers["x_forwarded_for"] || "").trim() : ""
    const ip = xff ? xff.split(",")[0].trim() : String(e.realIP() || "unknown")
    const isE2eLoopback =
      (ip === "127.0.0.1" || ip === "::1") &&
      typeof $os !== "undefined" &&
      typeof $os.getenv === "function" &&
      $os.getenv("MXT_E2E_MODE") === "1"
    const maxAttempts = isE2eLoopback ? 200 : 15
    const key = "mxt_admin_login_rl_" + ip
    const now = Date.now()
    let hits = e.app.store().get(key)
    if (!Array.isArray(hits)) hits = []
    hits = hits.filter((ts) => now - ts < 10 * 60 * 1000)
    if (hits.length >= maxAttempts) {
      return e.json(429, {
        code: "TOO_MANY_ATTEMPTS",
        message: "Demasiados intentos de acceso. Espera unos minutos antes de volver a intentar.",
      })
    }
    hits.push(now)
    e.app.store().set(key, hits)
  } catch (_) {}

  let body = {}
  try {
    body = e.requestInfo().body || {}
  } catch (_) {
    return e.json(400, { code: "INVALID_JSON", message: "Solicitud inválida." })
  }

  const email = String(body.email || "").trim().toLowerCase()
  const password = String(body.password || "")

  if (!email || !password) {
    return e.json(400, {
      code: "MISSING_CREDENTIALS",
      message: "Ingresa tu correo electrónico y contraseña.",
    })
  }

  // Intentar primero en admin_users
  let authRec = null
  let userPayload = null

  try {
    const candidate = e.app.findAuthRecordByEmail("admin_users", email)
    if (candidate && candidate.validatePassword(password)) {
      if (!candidate.getBool("is_active")) {
        return e.json(403, {
          code: "ACCOUNT_INACTIVE",
          message: "Tu cuenta administrativa está desactivada. Contacta al administrador.",
        })
      }
      authRec = candidate
      userPayload = {
        id: candidate.id,
        email: candidate.getString("email"),
        fullName: candidate.getString("full_name") || candidate.getString("email"),
        role: H.normalizeRole(candidate.getString("role")),
        isSuperuser: false,
      }
    }
  } catch (_) {}

  // Respaldo: permitir acceso directo a _superusers (el dueño ya tiene cuenta en PocketBase)
  if (!authRec) {
    try {
      const superCandidate = e.app.findAuthRecordByEmail("_superusers", email)
      if (superCandidate && superCandidate.validatePassword(password)) {
        authRec = superCandidate
        userPayload = {
          id: superCandidate.id,
          email: superCandidate.getString("email"),
          fullName: "Administrador Principal",
          role: "admin",
          isSuperuser: true,
        }
      }
    } catch (_) {}
  }

  if (!authRec || !userPayload) {
    return e.json(401, {
      code: "INVALID_CREDENTIALS",
      message: "Correo o contraseña incorrectos.",
    })
  }

  const token = authRec.newAuthToken()
  H.writeAudit(e.app, userPayload, "admin_session", authRec.id, "login", `Inicio de sesión exitoso (${userPayload.role})`)

  return e.json(200, {
    token,
    user: userPayload,
  })
})

// ---------------------------------------------------------------------------
// 2. GET /api/mexicanitos/admin/me
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/me",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "seller")
    if (error) return error
    return e.json(200, { user: actor })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 3. GET /api/mexicanitos/admin/dashboard (Indicadores reales)
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/dashboard",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error } = H.requireRole(e, "operator")
    if (error) return error

    const info = e.requestInfo()
    const fromDate = String((info.query && info.query["from"]) || "").trim()
    const toDate = String((info.query && info.query["to"]) || "").trim()
    const statusFilter = String((info.query && info.query["status"]) || "").trim()

    const allOrders = e.app.findRecordsByFilter("orders", "id != ''", "-created", 2000, 0)
    const allItems = e.app.findRecordsByFilter("order_items", "id != ''", "-created", 5000, 0)
    const allCustomers = e.app.findRecordsByFilter("customers", "id != ''", "-created", 2000, 0)
    const allPayments = e.app.findRecordsByFilter("payments", "id != ''", "-created", 2000, 0)
    const allVariants = e.app.findRecordsByFilter("product_variants", "is_active = true", "price_cents", 2000, 0)

    const todayMx = H.getMexicoDateKey(new Date())

    const itemsByOrder = {}
    for (const it of allItems) {
      const oid = it.getString("order_id")
      if (!itemsByOrder[oid]) itemsByOrder[oid] = []
      itemsByOrder[oid].push(it)
    }

    const includeExpired = String((info.query && info.query["includeExpired"]) || "") === "true"

    const filteredOrders = allOrders.filter((o) => {
      const st = o.getString("order_status")
      const d = H.toMexicoDateStr(o.getString("created"))
      if (fromDate && d < fromDate) return false
      if (toDate && d > toDate) return false
      if (statusFilter && statusFilter !== "all") {
        if (st !== statusFilter) return false
      } else if (!includeExpired && st === "Caducado") {
        return false
      }
      return true
    })

    const filteredOrderIds = {}
    let ordersToday = 0
    let ordersPending = 0
    let ordersConfirmed = 0
    let ordersDelivered = 0
    let ordersCancelled = 0
    let registeredAmountCents = 0
    let deliveredAmountCents = 0
    let nonCancelledCount = 0

    for (const o of filteredOrders) {
      filteredOrderIds[o.id] = true
      const status = o.getString("order_status")
      const createdMx = H.toMexicoDateStr(o.getString("created"))
      const totalCents = o.getInt("total_cents")

      if (createdMx === todayMx) ordersToday += 1
      if (status === "Pendiente de confirmación" || status === "Pago anticipado") ordersPending += 1
      if (
        status === "Confirmado" ||
        status === "Orden Producción PT" ||
        status === "Empacado" ||
        status === "En preparación" ||
        status === "Listo para entrega" ||
        status === "En entrega"
      ) {
        ordersConfirmed += 1
      }
      if (status === "Entregado" || status === "Cobrado") {
        ordersDelivered += 1
        deliveredAmountCents += totalCents
      }
      if (status === "Cancelado" || status === "Caducado") {
        if (status === "Cancelado") ordersCancelled += 1
      } else {
        registeredAmountCents += totalCents
        nonCancelledCount += 1
      }
    }

    let recordedPaymentsCents = 0
    for (const pay of allPayments) {
      if (filteredOrderIds[pay.getString("order_id")]) {
        recordedPaymentsCents += pay.getInt("amount_cents")
      }
    }

    const averageTicketCents =
      nonCancelledCount > 0 ? Math.round(registeredAmountCents / nonCancelledCount) : 0

    // Productos más solicitados (excluye cancelados y caducados)
    const productStats = {}
    for (const o of filteredOrders) {
      const st = o.getString("order_status")
      if (st === "Cancelado" || st === "Caducado") continue
      const oItems = itemsByOrder[o.id] || []
      for (const it of oItems) {
        const key = it.getString("product_name_snapshot")
        if (!productStats[key]) {
          productStats[key] = {
            productName: key,
            units: 0,
            revenueCents: 0,
            ordersCount: 0,
          }
        }
        productStats[key].units += it.getInt("quantity")
        productStats[key].revenueCents += it.getInt("line_total_cents")
        productStats[key].ordersCount += 1
      }
    }

    const topProducts = Object.values(productStats)
      .sort((a, b) => b.units - a.units)
      .slice(0, 6)

    // Clientes registrados y recurrentes
    let recurringCustomers = 0
    for (const c of allCustomers) {
      if (c.getInt("orders_count") > 1) recurringCustomers += 1
    }

    // Variantes agotadas e inventario bajo
    let outOfStockVariantsCount = 0
    let lowStockVariantsCount = 0
    for (const v of allVariants) {
      const avail = v.getString("availability_status")
      if (avail !== "available") outOfStockVariantsCount += 1
      const minStock = v.getInt("minimum_stock")
      const qty = v.getInt("stock_quantity")
      if (minStock > 0 && qty <= minStock) lowStockVariantsCount += 1
    }

    const recentOrders = filteredOrders.slice(0, 8).map((o) => {
      const count = (itemsByOrder[o.id] || []).reduce((acc, it) => acc + it.getInt("quantity"), 0)
      return H.serializeOrderSummary(o, count)
    })

    return e.json(200, {
      metrics: {
        ordersToday,
        ordersPending,
        ordersConfirmed,
        ordersDelivered,
        ordersCancelled,
        totalOrders: filteredOrders.length,
        totalCustomers: allCustomers.length,
        recurringCustomers,
        registeredAmountCents,
        deliveredAmountCents,
        recordedPaymentsCents,
        averageTicketCents,
        outOfStockVariantsCount,
        lowStockVariantsCount,
      },
      topProducts,
      recentOrders,
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 4. GET /api/mexicanitos/admin/orders
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/orders",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error } = H.requireRole(e, "seller")
    if (error) return error

    const q = String((e.requestInfo().query && e.requestInfo().query["q"]) || "")
      .trim()
      .toLowerCase()
    const statusFilter = String((e.requestInfo().query && e.requestInfo().query["status"]) || "").trim()
    const includeExpired =
      String((e.requestInfo().query && e.requestInfo().query["includeExpired"]) || "") === "true"
    const paymentFilter = String(
      (e.requestInfo().query && e.requestInfo().query["paymentStatus"]) || ""
    ).trim()
    const fromDate = String((e.requestInfo().query && e.requestInfo().query["from"]) || "").trim()
    const toDate = String((e.requestInfo().query && e.requestInfo().query["to"]) || "").trim()

    const allOrders = e.app.findRecordsByFilter("orders", "id != ''", "-created", 1000, 0)
    const allItems = e.app.findRecordsByFilter("order_items", "id != ''", "created", 5000, 0)
    const qtyByOrder = {}
    for (const it of allItems) {
      const oid = it.getString("order_id")
      qtyByOrder[oid] = (qtyByOrder[oid] || 0) + it.getInt("quantity")
    }

    const orders = allOrders
      .filter((o) => {
        const st = o.getString("order_status")
        if (statusFilter && statusFilter !== "all") {
          if (st !== statusFilter) return false
        } else if (!includeExpired && st === "Caducado") {
          return false
        }
        if (
          paymentFilter &&
          paymentFilter !== "all" &&
          o.getString("payment_status") !== paymentFilter
        ) {
          return false
        }
        const d = H.toMexicoDateStr(o.getString("created"))
        if (fromDate && d < fromDate) return false
        if (toDate && d > toDate) return false
        if (q) {
          const hay = [
            o.getString("order_number"),
            o.getString("customer_name_snapshot"),
            o.getString("customer_phone_snapshot"),
            o.getString("customer_email_snapshot"),
            o.getString("seller_name"),
          ]
            .join(" ")
            .toLowerCase()
          if (!hay.includes(q)) return false
        }
        return true
      })
      .map((o) => H.serializeOrderSummary(o, qtyByOrder[o.id] || 0))

    return e.json(200, { orders })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 5. GET /api/mexicanitos/admin/orders/{id}
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/orders/{id}",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error } = H.requireRole(e, "seller")
    if (error) return error

    const orderId = e.request.pathValue("id")
    let order = null
    try {
      order = e.app.findRecordById("orders", orderId)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Pedido no encontrado." })
    }

    const items = e.app.findRecordsByFilter("order_items", "order_id = {:oid}", "created", 100, 0, {
      oid: order.id,
    })
    const history = e.app.findRecordsByFilter(
      "order_status_history",
      "order_id = {:oid}",
      "-created",
      100,
      0,
      { oid: order.id }
    )
    const payments = e.app.findRecordsByFilter("payments", "order_id = {:oid}", "-created", 100, 0, {
      oid: order.id,
    })

    const totalQty = items.reduce((acc, it) => acc + it.getInt("quantity"), 0)

    return e.json(200, {
      order: H.serializeOrderSummary(order, totalQty),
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
      history: history.map((h) => ({
        id: h.id,
        previousStatus: h.getString("previous_status"),
        newStatus: h.getString("new_status"),
        changedBy: h.getString("changed_by"),
        notes: h.getString("notes"),
        created: h.getString("created"),
      })),
      payments: payments.map((p) => ({
        id: p.id,
        amountCents: p.getInt("amount_cents"),
        paymentMethod: p.getString("payment_method"),
        reference: p.getString("reference"),
        recordedBy: p.getString("recorded_by"),
        created: p.getString("created"),
      })),
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 6. PATCH /api/mexicanitos/admin/orders/{id}/status (Ciclo de vida estados)
// ---------------------------------------------------------------------------
routerAdd(
  "PATCH",
  "/api/mexicanitos/admin/orders/{id}/status",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "seller")
    if (error) return error

    const orderId = e.request.pathValue("id")
    const body = e.requestInfo().body || {}
    const nextStatus = String(body.newStatus || "").trim()
    const notes = String(body.notes || "").trim().slice(0, 500)

    let order = null
    try {
      order = e.app.findRecordById("orders", orderId)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Pedido no encontrado." })
    }

    const currentStatus = order.getString("order_status")
    const allowed = H.ORDER_TRANSITIONS[currentStatus] || []
    if (!allowed.includes(nextStatus)) {
      return e.json(400, {
        code: "INVALID_STATUS_TRANSITION",
        message: `No se puede pasar de "${currentStatus}" a "${nextStatus}". Transiciones permitidas: ${
          allowed.length > 0 ? allowed.join(", ") : "ninguna (estado final)"
        }.`,
      })
    }

    if (nextStatus === "Cancelado" && notes.length < 4) {
      return e.json(400, {
        code: "CANCEL_REASON_REQUIRED",
        message: "Para cancelar un pedido es obligatorio indicar el motivo (mínimo 4 caracteres).",
      })
    }

    e.app.runInTransaction((txApp) => {
      const txOrder = txApp.findRecordById("orders", orderId)
      txOrder.set("order_status", nextStatus)
      if (nextStatus === "Cancelado") {
        txOrder.set("cancel_reason", notes)
      }
      if (nextStatus === "Cobrado" && txOrder.getString("payment_status") !== "Pagado") {
        txOrder.set("payment_status", "Pagado")
      }
      if (nextStatus === "Pago anticipado" && txOrder.getString("payment_status") === "Pendiente") {
        txOrder.set("payment_status", "Parcial")
      }
      txApp.save(txOrder)

      const histCol = txApp.findCollectionByNameOrId("order_status_history")
      const hist = new Record(histCol)
      hist.set("order_id", txOrder.id)
      hist.set("previous_status", currentStatus)
      hist.set("new_status", nextStatus)
      hist.set("changed_by", `${actor.fullName} (${actor.email})`)
      hist.set("notes", notes)
      txApp.save(hist)

      H.writeAudit(
        txApp,
        actor,
        "order",
        txOrder.getString("order_number"),
        "status_change",
        `${currentStatus} -> ${nextStatus}${notes ? ` | Motivo/Nota: ${notes}` : ""}`
      )
    })

    const refreshed = e.app.findRecordById("orders", orderId)
    return e.json(200, { order: H.serializeOrderSummary(refreshed, 0) })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 7. PATCH /api/mexicanitos/admin/orders/{id} (Ajustes auditados, fechas y notas internas)
// ---------------------------------------------------------------------------
routerAdd(
  "PATCH",
  "/api/mexicanitos/admin/orders/{id}",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "operator")
    if (error) return error

    const orderId = e.request.pathValue("id")
    const body = e.requestInfo().body || {}

    let order = null
    try {
      order = e.app.findRecordById("orders", orderId)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Pedido no encontrado." })
    }

    const changes = []

    e.app.runInTransaction((txApp) => {
      const txOrder = txApp.findRecordById("orders", orderId)
      const items = txApp.findRecordsByFilter("order_items", "order_id = {:oid}", "created", 100, 0, {
        oid: orderId,
      })

      // Ajustes auditados de cantidades por partida
      if (Array.isArray(body.itemAdjustments) && body.itemAdjustments.length > 0) {
        const adjMap = {}
        for (const a of body.itemAdjustments) {
          const qty = parseInt(a.quantity, 10)
          if (a.itemId && Number.isFinite(qty) && qty >= 1 && qty <= 99) {
            adjMap[String(a.itemId)] = qty
          }
        }
        let newSubtotal = 0
        for (const it of items) {
          const oldQty = it.getInt("quantity")
          const targetQty = adjMap[it.id] !== undefined ? adjMap[it.id] : oldQty
          const unit = it.getInt("unit_price_cents")
          const lineTotal = unit * targetQty
          if (targetQty !== oldQty) {
            it.set("quantity", targetQty)
            it.set("line_total_cents", lineTotal)
            txApp.save(it)
            changes.push(
              `Partida ${it.getString("product_name_snapshot")} (${it.getString("presentation_snapshot")}): qty ${oldQty} -> ${targetQty}`
            )
          }
          newSubtotal += lineTotal
        }
        txOrder.set("subtotal_cents", newSubtotal)
      }

      if (body.discountCents !== undefined) {
        const disc = Math.max(0, parseInt(body.discountCents, 10) || 0)
        if (disc !== txOrder.getInt("discount_cents")) {
          changes.push(`Descuento: ${txOrder.getInt("discount_cents")} -> ${disc} centavos`)
          txOrder.set("discount_cents", disc)
        }
      }

      if (body.deliveryCostCents !== undefined) {
        const deliv = Math.max(0, parseInt(body.deliveryCostCents, 10) || 0)
        if (deliv !== txOrder.getInt("delivery_cost_cents")) {
          changes.push(`Envío: ${txOrder.getInt("delivery_cost_cents")} -> ${deliv} centavos`)
          txOrder.set("delivery_cost_cents", deliv)
        }
      }

      if (body.deliveryMethod !== undefined) {
        const dm = String(body.deliveryMethod || "").trim().slice(0, 80)
        if (dm && dm !== txOrder.getString("delivery_method")) {
          changes.push(`Entrega: ${txOrder.getString("delivery_method")} -> ${dm}`)
          txOrder.set("delivery_method", dm)
        }
      }

      const dateRe = /^\d{4}-\d{2}-\d{2}$/
      if (body.deliveryDate !== undefined) {
        const dd = String(body.deliveryDate || "").trim()
        const validDd = dd === "" || dateRe.test(dd) ? dd : txOrder.getString("delivery_date")
        if (validDd !== txOrder.getString("delivery_date")) {
          changes.push(`Fecha entrega: ${txOrder.getString("delivery_date") || "-"} -> ${validDd || "-"}`)
          txOrder.set("delivery_date", validDd)
        }
      }

      if (body.productionDate !== undefined) {
        const pd = String(body.productionDate || "").trim()
        const validPd = pd === "" || dateRe.test(pd) ? pd : txOrder.getString("production_date")
        if (validPd !== txOrder.getString("production_date")) {
          changes.push(`Fecha producción: ${txOrder.getString("production_date") || "-"} -> ${validPd || "-"}`)
          txOrder.set("production_date", validPd)
        }
      }

      if (body.internalNotes !== undefined) {
        const notes = String(body.internalNotes || "").trim().slice(0, 2000)
        if (notes !== txOrder.getString("internal_notes")) {
          changes.push("Notas internas actualizadas")
          txOrder.set("internal_notes", notes)
        }
      }

      if (body.paymentStatus !== undefined) {
        const ps = String(body.paymentStatus || "").trim()
        if (H.VALID_PAYMENT_STATUS.includes(ps) && ps !== txOrder.getString("payment_status")) {
          changes.push(`Estado pago: ${txOrder.getString("payment_status")} -> ${ps}`)
          txOrder.set("payment_status", ps)
        }
      }

      const recomputedTotal = Math.max(
        0,
        txOrder.getInt("subtotal_cents") -
          txOrder.getInt("discount_cents") +
          txOrder.getInt("delivery_cost_cents")
      )
      txOrder.set("total_cents", recomputedTotal)
      txApp.save(txOrder)

      if (changes.length > 0) {
        H.writeAudit(
          txApp,
          actor,
          "order",
          txOrder.getString("order_number"),
          "order_adjusted",
          changes.join(" | ")
        )
      }
    })

    const refreshed = e.app.findRecordById("orders", orderId)
    return e.json(200, { order: H.serializeOrderSummary(refreshed, 0) })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 8. POST /api/mexicanitos/admin/orders/{id}/payments (Pago informativo)
// ---------------------------------------------------------------------------
routerAdd(
  "POST",
  "/api/mexicanitos/admin/orders/{id}/payments",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "seller")
    if (error) return error

    const orderId = e.request.pathValue("id")
    const body = e.requestInfo().body || {}
    const amountCents = parseInt(body.amountCents, 10)
    const paymentMethod = String(body.paymentMethod || "Transferencia").trim().slice(0, 60)
    const reference = String(body.reference || "").trim().slice(0, 120)

    if (!Number.isFinite(amountCents) || amountCents <= 0) {
      return e.json(400, {
        code: "INVALID_AMOUNT",
        message: "El importe del pago debe ser mayor a cero.",
      })
    }

    try {
      e.app.findRecordById("orders", orderId)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Pedido no encontrado." })
    }

    let createdPayment = null
    let newPaymentStatus = "Pendiente"

    e.app.runInTransaction((txApp) => {
      const txOrder = txApp.findRecordById("orders", orderId)
      const payCol = txApp.findCollectionByNameOrId("payments")
      const pay = new Record(payCol)
      pay.set("order_id", txOrder.id)
      pay.set("amount_cents", amountCents)
      pay.set("payment_method", paymentMethod)
      pay.set("reference", reference)
      pay.set("recorded_by", `${actor.fullName} (${actor.email})`)
      txApp.save(pay)
      createdPayment = pay

      const allPays = txApp.findRecordsByFilter("payments", "order_id = {:oid}", "created", 100, 0, {
        oid: txOrder.id,
      })
      const sumPaid = allPays.reduce((acc, p) => acc + p.getInt("amount_cents"), 0)
      const totalCents = txOrder.getInt("total_cents")
      if (sumPaid >= totalCents && totalCents > 0) {
        newPaymentStatus = "Pagado"
      } else if (sumPaid > 0) {
        newPaymentStatus = "Parcial"
      } else {
        newPaymentStatus = "Pendiente"
      }

      txOrder.set("payment_status", newPaymentStatus)
      txApp.save(txOrder)

      H.writeAudit(
        txApp,
        actor,
        "payment",
        txOrder.getString("order_number"),
        "payment_recorded",
        `Pago informativo ${amountCents} centavos vía ${paymentMethod}${
          reference ? ` (Ref: ${reference})` : ""
        } -> Estado pago: ${newPaymentStatus}`
      )
    })

    return e.json(201, {
      payment: {
        id: createdPayment.id,
        amountCents: createdPayment.getInt("amount_cents"),
        paymentMethod: createdPayment.getString("payment_method"),
        reference: createdPayment.getString("reference"),
        recordedBy: createdPayment.getString("recorded_by"),
        created: createdPayment.getString("created"),
      },
      paymentStatus: newPaymentStatus,
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 9. GET /api/mexicanitos/admin/catalog (Catálogo completo para administración)
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/catalog",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error } = H.requireRole(e, "operator")
    if (error) return error

    const categories = e.app.findRecordsByFilter("categories", "id != ''", "display_order", 200, 0)
    const products = e.app.findRecordsByFilter("products", "id != ''", "popularity_rank", 500, 0)
    const variants = e.app.findRecordsByFilter("product_variants", "id != ''", "price_cents", 2000, 0)
    const images = e.app.findRecordsByFilter("product_images", "id != ''", "display_order", 2000, 0)

    const variantsByProd = {}
    for (const v of variants) {
      const pid = v.getString("product_id")
      if (!variantsByProd[pid]) variantsByProd[pid] = []
      variantsByProd[pid].push({
        id: v.id,
        codeId: v.getString("code_id"),
        productId: pid,
        sku: v.getString("sku"),
        presentation: v.getString("presentation"),
        label: v.getString("label"),
        netContent: v.getFloat("net_content"),
        unit: v.getString("unit"),
        priceCents: v.getInt("price_cents"),
        stockQuantity: v.getInt("stock_quantity"),
        minimumStock: v.getInt("minimum_stock"),
        availabilityStatus: v.getString("availability_status") || "available",
        isActive: v.getBool("is_active"),
      })
    }

    const imagesByProd = {}
    for (const img of images) {
      const pid = img.getString("product_id")
      if (!imagesByProd[pid]) imagesByProd[pid] = []
      imagesByProd[pid].push({
        id: img.id,
        url: H.resolvePublicImageUrl("product_images", img, "image_file", "image_url"),
        isUploadedFile: Boolean(img.getString("image_file")),
        altText: img.getString("alt_text"),
        displayOrder: img.getInt("display_order"),
        isPrimary: img.getBool("is_primary"),
      })
    }

    const mappedCategories = categories.map((c) => ({
      id: c.id,
      codeId: c.getString("code_id"),
      name: c.getString("name"),
      slug: c.getString("slug"),
      shortTagline: c.getString("short_tagline"),
      description: c.getString("description"),
      imageUrl: H.resolvePublicImageUrl("categories", c, "image_file", "image_url"),
      displayOrder: c.getInt("display_order"),
      isActive: c.getBool("is_active"),
      isFeatured: c.getBool("is_featured"),
    }))

    const mappedProducts = products.map((p) => ({
      id: p.id,
      codeId: p.getString("code_id"),
      categoryId: p.getString("category_id"),
      name: p.getString("name"),
      slug: p.getString("slug"),
      shortDescription: p.getString("short_description"),
      description: p.getString("description"),
      ingredients: p.getString("ingredients") || "",
      allergens: p.getString("allergens") || "",
      nutritionalInformation: p.getString("nutritional_information") || "",
      badge: p.getString("badge") || "",
      isFeatured: p.getBool("is_featured"),
      isNew: p.getBool("is_new"),
      popularityRank: p.getInt("popularity_rank"),
      hasOfficialPhoto: p.getBool("has_official_photo"),
      isActive: p.getBool("is_active"),
      isArchived: p.getBool("is_archived"),
      catalogStatus: p.getString("catalog_status") || "vigente",
      images: imagesByProd[p.id] || [],
      variants: variantsByProd[p.id] || [],
    }))

    return e.json(200, { categories: mappedCategories, products: mappedProducts })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 10. POST & PATCH /api/mexicanitos/admin/categories
// ---------------------------------------------------------------------------
routerAdd(
  "POST",
  "/api/mexicanitos/admin/categories",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "operator")
    if (error) return error

    const body = e.requestInfo().body || {}
    const name = String(body.name || "").trim()
    if (!name) return e.json(400, { code: "INVALID_NAME", message: "El nombre es obligatorio." })

    const slug = H.slugify(body.slug || name)
    const codeId = `cat-${slug}`

    const col = e.app.findCollectionByNameOrId("categories")
    const rec = new Record(col)
    rec.set("code_id", codeId)
    rec.set("name", name.slice(0, 120))
    rec.set("slug", slug)
    rec.set("short_tagline", String(body.shortTagline || "").trim().slice(0, 200))
    rec.set("description", String(body.description || "").trim().slice(0, 1000))
    rec.set("image_url", String(body.imageUrl || "").trim().slice(0, 300))
    rec.set("display_order", parseInt(body.displayOrder, 10) || 10)
    rec.set("is_active", body.isActive !== false)
    rec.set("is_featured", body.isFeatured === true)

    try {
      e.app.save(rec)
    } catch (err) {
      return e.json(400, {
        code: "CATEGORY_SAVE_ERROR",
        message: "No se pudo crear la categoría (verifica que el identificador/slug no esté repetido).",
      })
    }

    H.writeAudit(e.app, actor, "category", rec.id, "create", `Categoría creada: ${name}`)
    return e.json(201, { id: rec.id, slug })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

routerAdd(
  "PATCH",
  "/api/mexicanitos/admin/categories/{id}",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "operator")
    if (error) return error

    const id = e.request.pathValue("id")
    const body = e.requestInfo().body || {}
    let rec = null
    try {
      rec = e.app.findRecordById("categories", id)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Categoría no encontrada." })
    }

    if (body.name !== undefined) rec.set("name", String(body.name).trim().slice(0, 120))
    if (body.slug !== undefined) rec.set("slug", H.slugify(body.slug))
    if (body.shortTagline !== undefined)
      rec.set("short_tagline", String(body.shortTagline).trim().slice(0, 200))
    if (body.description !== undefined)
      rec.set("description", String(body.description).trim().slice(0, 1000))
    if (body.imageUrl !== undefined) rec.set("image_url", String(body.imageUrl).trim().slice(0, 300))
    if (body.displayOrder !== undefined) rec.set("display_order", parseInt(body.displayOrder, 10) || 0)
    if (body.isActive !== undefined) rec.set("is_active", Boolean(body.isActive))
    if (body.isFeatured !== undefined) rec.set("is_featured", Boolean(body.isFeatured))

    e.app.save(rec)
    H.writeAudit(e.app, actor, "category", rec.id, "update", `Categoría actualizada: ${rec.getString("name")}`)
    return e.json(200, { id: rec.id })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 11. POST & PATCH /api/mexicanitos/admin/products (Producto + Variantes)
// ---------------------------------------------------------------------------
routerAdd(
  "POST",
  "/api/mexicanitos/admin/products",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "operator")
    if (error) return error

    const body = e.requestInfo().body || {}
    const name = String(body.name || "").trim()
    const categoryId = String(body.categoryId || "").trim()
    if (!name || !categoryId) {
      return e.json(400, {
        code: "INVALID_PRODUCT",
        message: "Nombre y categoría son obligatorios.",
      })
    }

    const slug = H.slugify(body.slug || name)
    const codeId = `prod-${slug}`
    let createdId = ""

    try {
      e.app.runInTransaction((txApp) => {
        const prodCol = txApp.findCollectionByNameOrId("products")
        const prod = new Record(prodCol)
        prod.set("code_id", codeId)
        prod.set("category_id", categoryId)
        prod.set("name", name.slice(0, 160))
        prod.set("slug", slug)
        prod.set("short_description", String(body.shortDescription || "").trim().slice(0, 300))
        prod.set("description", String(body.description || "").trim().slice(0, 2000))
        prod.set("ingredients", String(body.ingredients || "").trim().slice(0, 1000))
        prod.set("allergens", String(body.allergens || "").trim().slice(0, 1000))
        prod.set(
          "nutritional_information",
          String(body.nutritionalInformation || "").trim().slice(0, 2000)
        )
        prod.set("badge", String(body.badge || "").trim().slice(0, 40))
        prod.set("is_featured", Boolean(body.isFeatured))
        prod.set("is_new", Boolean(body.isNew))
        prod.set("popularity_rank", parseInt(body.popularityRank, 10) || 50)
        prod.set("has_official_photo", Boolean(body.hasOfficialPhoto))
        const createCatalogStatus = H.VALID_CATALOG_STATUS.includes(body.catalogStatus)
          ? body.catalogStatus
          : "vigente"
        prod.set("catalog_status", createCatalogStatus)
        prod.set(
          "is_active",
          createCatalogStatus === "vigente" ? body.isActive !== false : false
        )
        prod.set("is_archived", false)
        txApp.save(prod)
        createdId = prod.id

        const varCol = txApp.findCollectionByNameOrId("product_variants")
        const rawVariants = Array.isArray(body.variants) ? body.variants : []
        rawVariants.forEach((v, idx) => {
          const vRec = new Record(varCol)
          const pres = String(v.presentation || "Bolsa Medium").trim().slice(0, 60)
          const label = String(v.label || pres).trim().slice(0, 100)
          const sku = String(v.sku || `MXT-${slug.slice(0, 8).toUpperCase()}-${idx + 1}`)
            .trim()
            .slice(0, 60)
          vRec.set("code_id", `var-${slug}-${idx + 1}-${Date.now().toString(36)}`)
          vRec.set("product_id", prod.id)
          vRec.set("sku", sku)
          vRec.set("presentation", pres)
          vRec.set("label", label)
          vRec.set("net_content", Number(v.netContent) || 100)
          vRec.set("unit", String(v.unit || "g").trim().slice(0, 10))
          vRec.set("price_cents", Math.max(0, parseInt(v.priceCents, 10) || 0))
          vRec.set("stock_quantity", Math.max(0, parseInt(v.stockQuantity, 10) || 0))
          vRec.set("minimum_stock", Math.max(0, parseInt(v.minimumStock, 10) || 0))
          const vAvail = H.VALID_AVAILABILITY.includes(v.availabilityStatus)
            ? v.availabilityStatus
            : "available"
          vRec.set("availability_status", vAvail)
          vRec.set(
            "is_active",
            vAvail === "no_vigente" || vAvail === "futura" ? false : v.isActive !== false
          )
          txApp.save(vRec)
        })

        H.writeAudit(txApp, actor, "product", prod.id, "create", `Producto creado: ${name} (${rawVariants.length} variantes)`)
      })
    } catch (err) {
      return e.json(400, {
        code: "PRODUCT_CREATE_ERROR",
        message: "No se pudo crear el producto. Revisa que el slug y los SKUs sean únicos.",
      })
    }

    return e.json(201, { id: createdId, slug })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

routerAdd(
  "PATCH",
  "/api/mexicanitos/admin/products/{id}",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "operator")
    if (error) return error

    const id = e.request.pathValue("id")
    const body = e.requestInfo().body || {}

    try {
      e.app.findRecordById("products", id)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Producto no encontrado." })
    }

    try {
      e.app.runInTransaction((txApp) => {
        const prod = txApp.findRecordById("products", id)
        if (body.categoryId !== undefined) prod.set("category_id", String(body.categoryId))
        if (body.name !== undefined) prod.set("name", String(body.name).trim().slice(0, 160))
        if (body.slug !== undefined) prod.set("slug", H.slugify(body.slug))
        if (body.shortDescription !== undefined)
          prod.set("short_description", String(body.shortDescription).trim().slice(0, 300))
        if (body.description !== undefined)
          prod.set("description", String(body.description).trim().slice(0, 2000))
        if (body.ingredients !== undefined)
          prod.set("ingredients", String(body.ingredients).trim().slice(0, 1000))
        if (body.allergens !== undefined)
          prod.set("allergens", String(body.allergens).trim().slice(0, 1000))
        if (body.nutritionalInformation !== undefined)
          prod.set(
            "nutritional_information",
            String(body.nutritionalInformation).trim().slice(0, 2000)
          )
        if (body.badge !== undefined) prod.set("badge", String(body.badge).trim().slice(0, 40))
        if (body.isFeatured !== undefined) prod.set("is_featured", Boolean(body.isFeatured))
        if (body.isNew !== undefined) prod.set("is_new", Boolean(body.isNew))
        if (body.popularityRank !== undefined)
          prod.set("popularity_rank", parseInt(body.popularityRank, 10) || 50)
        if (body.catalogStatus !== undefined && H.VALID_CATALOG_STATUS.includes(body.catalogStatus)) {
          prod.set("catalog_status", body.catalogStatus)
          if (body.catalogStatus !== "vigente") {
            prod.set("is_active", false)
          }
        }
        if (body.isActive !== undefined) {
          const effStatus = prod.getString("catalog_status") || "vigente"
          prod.set("is_active", effStatus === "vigente" ? Boolean(body.isActive) : false)
        }
        if (body.isArchived !== undefined) {
          const archived = Boolean(body.isArchived)
          prod.set("is_archived", archived)
          if (archived) prod.set("is_active", false)
        }
        txApp.save(prod)

        // Upsert de variantes si se envían
        if (Array.isArray(body.variants)) {
          const varCol = txApp.findCollectionByNameOrId("product_variants")
          for (const v of body.variants) {
            let vRec = null
            if (v.id) {
              try {
                vRec = txApp.findRecordById("product_variants", String(v.id))
              } catch (_) {}
            }
            if (!vRec) {
              vRec = new Record(varCol)
              vRec.set(
                "code_id",
                `var-${prod.getString("slug")}-${Date.now().toString(36)}-${Math.floor(
                  Math.random() * 999
                )}`
              )
              vRec.set("product_id", prod.id)
            }
            if (v.sku !== undefined) vRec.set("sku", String(v.sku).trim().slice(0, 60))
            if (v.presentation !== undefined)
              vRec.set("presentation", String(v.presentation).trim().slice(0, 60))
            if (v.label !== undefined) vRec.set("label", String(v.label).trim().slice(0, 100))
            if (v.netContent !== undefined) vRec.set("net_content", Number(v.netContent) || 100)
            if (v.unit !== undefined) vRec.set("unit", String(v.unit).trim().slice(0, 10))
            if (v.priceCents !== undefined)
              vRec.set("price_cents", Math.max(0, parseInt(v.priceCents, 10) || 0))
            if (v.stockQuantity !== undefined)
              vRec.set("stock_quantity", Math.max(0, parseInt(v.stockQuantity, 10) || 0))
            if (v.minimumStock !== undefined)
              vRec.set("minimum_stock", Math.max(0, parseInt(v.minimumStock, 10) || 0))
            if (v.availabilityStatus !== undefined && H.VALID_AVAILABILITY.includes(v.availabilityStatus)) {
              vRec.set("availability_status", v.availabilityStatus)
              if (v.availabilityStatus === "no_vigente" || v.availabilityStatus === "futura") {
                vRec.set("is_active", false)
              }
            }
            if (v.isActive !== undefined) {
              const effAvail = vRec.getString("availability_status")
              vRec.set(
                "is_active",
                effAvail === "no_vigente" || effAvail === "futura" ? false : Boolean(v.isActive)
              )
            }
            txApp.save(vRec)
          }
        }

        H.writeAudit(
          txApp,
          actor,
          "product",
          prod.id,
          body.isArchived ? "archive" : "update",
          `Producto actualizado: ${prod.getString("name")}`
        )
      })
    } catch (err) {
      return e.json(400, {
        code: "PRODUCT_UPDATE_ERROR",
        message: "No se pudo actualizar el producto. Verifica que los SKUs y slug no estén duplicados.",
      })
    }

    return e.json(200, { id })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 12. POST /api/mexicanitos/admin/products/{id}/images & DELETE image (DT-02 Storage)
// ---------------------------------------------------------------------------
routerAdd(
  "POST",
  "/api/mexicanitos/admin/products/{id}/images",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "operator")
    if (error) return error

    const prodId = e.request.pathValue("id")
    let prod = null
    try {
      prod = e.app.findRecordById("products", prodId)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Producto no encontrado." })
    }

    const files = e.findUploadedFiles("file")
    if (!files || files.length === 0 || !files[0]) {
      return e.json(400, {
        code: "FILE_REQUIRED",
        message: "Adjunta una imagen en formato WebP, JPG o PNG (máximo 5 MB).",
      })
    }

    const uploaded = files[0]
    const info = e.requestInfo()
    const body = info.body || {}
    const altText = String(body.altText || prod.getString("name")).trim().slice(0, 250)
    const setPrimary = String(body.isPrimary) === "true" || body.isPrimary === true

    const existingImages = e.app.findRecordsByFilter(
      "product_images",
      "product_id = {:pid}",
      "display_order",
      50,
      0,
      { pid: prod.id }
    )

    const col = e.app.findCollectionByNameOrId("product_images")
    const imgRec = new Record(col)
    imgRec.set("product_id", prod.id)
    imgRec.set("image_file", uploaded)
    imgRec.set("image_url", "")
    imgRec.set("alt_text", altText)
    imgRec.set("display_order", existingImages.length + 1)
    imgRec.set("is_primary", setPrimary || existingImages.length === 0)

    try {
      e.app.save(imgRec)
      if (setPrimary) {
        for (const oldImg of existingImages) {
          if (oldImg.getBool("is_primary")) {
            oldImg.set("is_primary", false)
            e.app.save(oldImg)
          }
        }
      }
      if (!prod.getBool("has_official_photo")) {
        prod.set("has_official_photo", true)
        e.app.save(prod)
      }
    } catch (err) {
      return e.json(400, {
        code: "IMAGE_UPLOAD_ERROR",
        message: "Archivo no válido. Usa únicamente WebP, JPG o PNG de máximo 5 MB.",
      })
    }

    const resolvedUrl = H.resolvePublicImageUrl("product_images", imgRec, "image_file", "image_url")
    H.writeAudit(
      e.app,
      actor,
      "product_image",
      imgRec.id,
      "upload",
      `Foto subida en PocketBase Storage para ${prod.getString("name")}`
    )

    return e.json(201, {
      image: {
        id: imgRec.id,
        url: resolvedUrl,
        isUploadedFile: true,
        altText: imgRec.getString("alt_text"),
        displayOrder: imgRec.getInt("display_order"),
        isPrimary: imgRec.getBool("is_primary"),
      },
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

routerAdd(
  "DELETE",
  "/api/mexicanitos/admin/product-images/{imageId}",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "operator")
    if (error) return error

    const imageId = e.request.pathValue("imageId")
    let imgRec = null
    try {
      imgRec = e.app.findRecordById("product_images", imageId)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Imagen no encontrada." })
    }

    const pid = imgRec.getString("product_id")
    e.app.delete(imgRec)
    H.writeAudit(e.app, actor, "product_image", imageId, "delete", `Imagen eliminada del producto ${pid}`)
    return e.json(200, { deleted: true })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 13. POST /api/mexicanitos/admin/products/import-csv (Vista previa + aplicación)
// ---------------------------------------------------------------------------
routerAdd(
  "POST",
  "/api/mexicanitos/admin/products/import-csv",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "operator")
    if (error) return error

    const body = e.requestInfo().body || {}
    const rows = Array.isArray(body.rows) ? body.rows : []
    const dryRun = body.dryRun !== false

    if (rows.length === 0 || rows.length > 500) {
      return e.json(400, {
        code: "INVALID_CSV_ROWS",
        message: "Envía entre 1 y 500 filas de variantes para validar/importar.",
      })
    }

    const existingVariants = e.app.findRecordsByFilter("product_variants", "id != ''", "", 2000, 0)
    const variantBySku = {}
    for (const v of existingVariants) {
      variantBySku[v.getString("sku").toUpperCase()] = v
    }

    const preview = []
    const errors = []

    rows.forEach((row, index) => {
      const lineNum = index + 2
      const sku = String(row.sku || "").trim().toUpperCase()
      const priceMxn = Number(row.priceMxn)
      const avail = String(row.availabilityStatus || "available").trim()

      if (!sku) {
        errors.push(`Fila ${lineNum}: SKU vacío.`)
        return
      }
      if (!Number.isFinite(priceMxn) || priceMxn < 0) {
        errors.push(`Fila ${lineNum} (${sku}): precio inválido.`)
        return
      }
      if (!H.VALID_AVAILABILITY.includes(avail)) {
        errors.push(`Fila ${lineNum} (${sku}): disponibilidad "${avail}" no válida.`)
        return
      }

      const existing = variantBySku[sku]
      if (!existing) {
        errors.push(`Fila ${lineNum} (${sku}): SKU no encontrado en el catálogo actual.`)
        return
      }

      const newPriceCents = Math.round(priceMxn * 100)
      const oldPriceCents = existing.getInt("price_cents")
      const oldAvail = existing.getString("availability_status")
      preview.push({
        sku,
        variantId: existing.id,
        label: existing.getString("label"),
        oldPriceCents,
        newPriceCents,
        oldAvailability: oldAvail,
        newAvailability: avail,
        changed: oldPriceCents !== newPriceCents || oldAvail !== avail,
      })
    })

    if (dryRun || errors.length > 0) {
      return e.json(200, {
        dryRun: true,
        validCount: preview.length,
        changedCount: preview.filter((p) => p.changed).length,
        errors,
        preview,
      })
    }

    let updatedCount = 0
    e.app.runInTransaction((txApp) => {
      for (const item of preview) {
        if (!item.changed) continue
        const rec = txApp.findRecordById("product_variants", item.variantId)
        rec.set("price_cents", item.newPriceCents)
        rec.set("availability_status", item.newAvailability)
        txApp.save(rec)
        updatedCount += 1
      }
      H.writeAudit(
        txApp,
        actor,
        "catalog_csv",
        "import",
        "csv_import",
        `Importación CSV aplicada: ${updatedCount} variantes actualizadas de ${preview.length} validadas.`
      )
    })

    return e.json(200, {
      dryRun: false,
      updatedCount,
      errors: [],
      preview,
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 14. Directorio Privado de Clientes + ARCO (VUL-07)
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/customers",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error } = H.requireRole(e, "seller")
    if (error) return error

    const q = String((e.requestInfo().query && e.requestInfo().query["q"]) || "")
      .trim()
      .toLowerCase()

    const allCustomers = e.app.findRecordsByFilter("customers", "id != ''", "-last_order_at", 2000, 0)
    const allOrders = e.app.findRecordsByFilter("orders", "id != ''", "-created", 3000, 0)

    const statsByCustomer = {}
    for (const o of allOrders) {
      const cid = o.getString("customer_id")
      if (!statsByCustomer[cid]) {
        statsByCustomer[cid] = { total: 0, delivered: 0, deliveredCents: 0 }
      }
      statsByCustomer[cid].total += 1
      if (o.getString("order_status") === "Entregado") {
        statsByCustomer[cid].delivered += 1
        statsByCustomer[cid].deliveredCents += o.getInt("total_cents")
      }
    }

    const customers = allCustomers
      .filter((c) => {
        if (!q) return true
        const hay = [
          c.getString("full_name"),
          c.getString("phone_normalized"),
          c.getString("phone_formatted"),
          c.getString("email"),
        ]
          .join(" ")
          .toLowerCase()
        return hay.includes(q)
      })
      .map((c) => {
        const st = statsByCustomer[c.id] || { total: 0, delivered: 0, deliveredCents: 0 }
        return {
          id: c.id,
          fullName: c.getString("full_name"),
          phoneNormalized: c.getString("phone_normalized"),
          phoneFormatted: c.getString("phone_formatted"),
          email: c.getString("email") || "",
          marketingConsent: c.getBool("marketing_consent"),
          ordersCount: st.total || c.getInt("orders_count"),
          deliveredOrdersCount: st.delivered,
          deliveredAmountCents: st.deliveredCents,
          adminNotes: c.getString("admin_notes") || "",
          arcoStatus: c.getString("arco_status") || "active",
          arcoNotes: c.getString("arco_notes") || "",
          firstOrderAt: c.getString("first_order_at"),
          lastOrderAt: c.getString("last_order_at"),
        }
      })

    return e.json(200, { customers })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

routerAdd(
  "GET",
  "/api/mexicanitos/admin/customers/{id}",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error } = H.requireRole(e, "operator")
    if (error) return error

    const cid = e.request.pathValue("id")
    let c = null
    try {
      c = e.app.findRecordById("customers", cid)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Cliente no encontrado." })
    }

    const orders = e.app.findRecordsByFilter("orders", "customer_id = {:cid}", "-created", 200, 0, {
      cid,
    })
    const consents = e.app.findRecordsByFilter(
      "privacy_consents",
      "customer_id = {:cid}",
      "-created",
      100,
      0,
      { cid }
    )

    return e.json(200, {
      customer: {
        id: c.id,
        fullName: c.getString("full_name"),
        phoneNormalized: c.getString("phone_normalized"),
        phoneFormatted: c.getString("phone_formatted"),
        email: c.getString("email") || "",
        marketingConsent: c.getBool("marketing_consent"),
        ordersCount: orders.length,
        adminNotes: c.getString("admin_notes") || "",
        arcoStatus: c.getString("arco_status") || "active",
        arcoNotes: c.getString("arco_notes") || "",
        firstOrderAt: c.getString("first_order_at"),
        lastOrderAt: c.getString("last_order_at"),
      },
      orders: orders.map((o) => H.serializeOrderSummary(o, 0)),
      consents: consents.map((cn) => ({
        id: cn.id,
        version: cn.getString("privacy_notice_version"),
        type: cn.getString("consent_type"),
        given: cn.getBool("consent_given"),
        created: cn.getString("created"),
      })),
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

routerAdd(
  "PATCH",
  "/api/mexicanitos/admin/customers/{id}",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "operator")
    if (error) return error

    const cid = e.request.pathValue("id")
    const body = e.requestInfo().body || {}
    let c = null
    try {
      c = e.app.findRecordById("customers", cid)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Cliente no encontrado." })
    }

    if (body.adminNotes !== undefined) {
      c.set("admin_notes", String(body.adminNotes || "").trim().slice(0, 2000))
    }
    if (body.marketingConsent !== undefined) {
      c.set("marketing_consent", Boolean(body.marketingConsent))
    }
    e.app.save(c)
    H.writeAudit(e.app, actor, "customer", cid, "update_notes", "Notas/preferencias del cliente actualizadas")
    return e.json(200, { id: cid })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

routerAdd(
  "POST",
  "/api/mexicanitos/admin/customers/{id}/arco",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    // Solo Administrador puede ejecutar operaciones ARCO (rectificación / anonimización)
    const { error, actor } = H.requireRole(e, "admin")
    if (error) return error

    const cid = e.request.pathValue("id")
    const body = e.requestInfo().body || {}
    const action = String(body.action || "").trim()
    const notes = String(body.notes || "").trim().slice(0, 500)

    let c = null
    try {
      c = e.app.findRecordById("customers", cid)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Cliente no encontrado." })
    }

    if (action === "access") {
      const orders = e.app.findRecordsByFilter("orders", "customer_id = {:cid}", "-created", 200, 0, {
        cid,
      })
      const consents = e.app.findRecordsByFilter(
        "privacy_consents",
        "customer_id = {:cid}",
        "-created",
        100,
        0,
        { cid }
      )
      H.writeAudit(e.app, actor, "customer_arco", cid, "arco_access", `Exportación de datos ARCO (Acceso). ${notes}`)
      return e.json(200, {
        exportedAt: new Date().toISOString(),
        customer: {
          id: c.id,
          fullName: c.getString("full_name"),
          phoneNormalized: c.getString("phone_normalized"),
          email: c.getString("email"),
          marketingConsent: c.getBool("marketing_consent"),
          firstOrderAt: c.getString("first_order_at"),
          lastOrderAt: c.getString("last_order_at"),
        },
        orders: orders.map((o) => ({
          orderNumber: o.getString("order_number"),
          created: o.getString("created"),
          orderStatus: o.getString("order_status"),
          totalCents: o.getInt("total_cents"),
        })),
        consents: consents.map((cn) => ({
          version: cn.getString("privacy_notice_version"),
          type: cn.getString("consent_type"),
          given: cn.getBool("consent_given"),
          created: cn.getString("created"),
        })),
      })
    }

    if (action === "rectify") {
      if (body.fullName) c.set("full_name", String(body.fullName).trim().slice(0, 120))
      if (body.email !== undefined) c.set("email", String(body.email || "").trim().slice(0, 160))
      if (body.marketingConsent !== undefined) c.set("marketing_consent", Boolean(body.marketingConsent))
      c.set("arco_status", "rectified")
      c.set("arco_notes", notes || "Datos rectificados a solicitud ARCO.")
      e.app.save(c)
      H.writeAudit(e.app, actor, "customer_arco", cid, "arco_rectify", `Rectificación ARCO aplicada. ${notes}`)
      return e.json(200, { status: "rectified" })
    }

    if (action === "anonymize") {
      const anonTag = `ANON-${cid.slice(0, 6).toUpperCase()}`
      e.app.runInTransaction((txApp) => {
        const txC = txApp.findRecordById("customers", cid)
        txC.set("full_name", `Cliente Anonimizado (${anonTag})`)
        txC.set("phone_normalized", `anon-${cid}`)
        txC.set("phone_formatted", "Anonimizado")
        txC.set("email", "")
        txC.set("marketing_consent", false)
        txC.set("admin_notes", "")
        txC.set("arco_status", "anonymized")
        txC.set("arco_notes", notes || "Cancelación/Anonimización ARCO ejecutada.")
        txApp.save(txC)

        // También anonimizar snapshot de pedidos del cliente conservando importes contables
        const orders = txApp.findRecordsByFilter("orders", "customer_id = {:cid}", "", 500, 0, { cid })
        for (const o of orders) {
          o.set("customer_name_snapshot", `Cliente Anonimizado (${anonTag})`)
          o.set("customer_phone_snapshot", "Anonimizado")
          o.set("customer_email_snapshot", "")
          txApp.save(o)
        }

        H.writeAudit(
          txApp,
          actor,
          "customer_arco",
          cid,
          "arco_anonymize",
          `Anonimización ARCO aplicada en cliente y ${orders.length} pedidos. ${notes}`
        )
      })
      return e.json(200, { status: "anonymized" })
    }

    return e.json(400, {
      code: "INVALID_ARCO_ACTION",
      message: "Acción ARCO no reconocida (usa access, rectify o anonymize).",
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 15. GET & PATCH /api/mexicanitos/admin/settings (SOLO ADMINISTRADOR)
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/settings",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error } = H.requireRole(e, "admin")
    if (error) return error

    let value = null
    try {
      const rec = e.app.findFirstRecordByFilter("store_settings", "setting_key = {:k}", {
        k: "public_store_config",
      })
      if (rec) value = rec.get("setting_value")
    } catch (_) {}

    return e.json(200, { settings: value })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

routerAdd(
  "PATCH",
  "/api/mexicanitos/admin/settings",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "admin")
    if (error) return error

    const body = e.requestInfo().body || {}
    const incoming = body.settings
    if (!incoming || typeof incoming !== "object") {
      return e.json(400, { code: "INVALID_SETTINGS", message: "Configuración inválida." })
    }

    let rec = null
    try {
      rec = e.app.findFirstRecordByFilter("store_settings", "setting_key = {:k}", {
        k: "public_store_config",
      })
    } catch (_) {}

    if (!rec) {
      const col = e.app.findCollectionByNameOrId("store_settings")
      rec = new Record(col)
      rec.set("setting_key", "public_store_config")
      rec.set("is_public", true)
    }

    let current = {}
    try {
      const rawStr = rec.getString("setting_value")
      if (rawStr) {
        const parsed = JSON.parse(rawStr)
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          current = parsed
        }
      }
    } catch (_) {
      current = {}
    }

    const merged = Object.assign({}, current, incoming)
    rec.set("setting_value", JSON.stringify(merged))
    rec.set("is_public", true)
    e.app.save(rec)

    H.writeAudit(
      e.app,
      actor,
      "store_settings",
      "public_store_config",
      "update",
      `Configuración comercial actualizada (nieve=${merged.seasonalEffect || "none"}, tel=${
        merged.phoneDisplayRaw || ""
      })`
    )

    return e.json(200, { settings: merged })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 16. Gestión de Equipo Administrativo / Roles (SOLO ADMINISTRADOR)
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/users",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error } = H.requireRole(e, "admin")
    if (error) return error

    const users = e.app.findRecordsByFilter("admin_users", "id != ''", "-created", 100, 0)
    return e.json(200, {
      users: users.map((u) => ({
        id: u.id,
        email: u.getString("email"),
        fullName: u.getString("full_name"),
        role: u.getString("role"),
        isActive: u.getBool("is_active"),
        created: u.getString("created"),
      })),
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

routerAdd(
  "POST",
  "/api/mexicanitos/admin/users",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "admin")
    if (error) return error

    const body = e.requestInfo().body || {}
    const email = String(body.email || "").trim().toLowerCase()
    const fullName = String(body.fullName || "").trim()
    const password = String(body.password || "")
    const role = H.normalizeRole(body.role)

    if (!email || !fullName || password.length < 10) {
      return e.json(400, {
        code: "INVALID_ADMIN_USER",
        message: "Ingresa nombre completo, correo válido y una contraseña de al menos 10 caracteres.",
      })
    }

    const col = e.app.findCollectionByNameOrId("admin_users")
    const rec = new Record(col)
    rec.set("email", email)
    rec.set("emailVisibility", true)
    rec.set("full_name", fullName.slice(0, 120))
    rec.set("role", role)
    rec.set("is_active", true)
    rec.setPassword(password)

    try {
      e.app.save(rec)
    } catch (err) {
      return e.json(400, {
        code: "USER_CREATE_ERROR",
        message: "No se pudo crear el usuario (verifica que el correo no esté registrado).",
      })
    }

    H.writeAudit(e.app, actor, "admin_user", rec.id, "create", `Usuario creado: ${email} (${role})`)
    return e.json(201, {
      user: {
        id: rec.id,
        email,
        fullName,
        role,
        isActive: true,
      },
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

routerAdd(
  "PATCH",
  "/api/mexicanitos/admin/users/{id}",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "admin")
    if (error) return error

    const id = e.request.pathValue("id")
    const body = e.requestInfo().body || {}
    let rec = null
    try {
      rec = e.app.findRecordById("admin_users", id)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Usuario no encontrado." })
    }

    if (body.fullName !== undefined) rec.set("full_name", String(body.fullName).trim().slice(0, 120))
    if (H.VALID_ROLES.includes(body.role)) rec.set("role", body.role)
    if (body.isActive !== undefined) rec.set("is_active", Boolean(body.isActive))
    if (body.password && String(body.password).length >= 10) {
      rec.setPassword(String(body.password))
    }

    e.app.save(rec)
    H.writeAudit(
      e.app,
      actor,
      "admin_user",
      rec.id,
      "update",
      `Usuario ${rec.getString("email")}: rol=${rec.getString("role")}, activo=${rec.getBool("is_active")}`
    )
    return e.json(200, { id: rec.id })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 17. GET /api/mexicanitos/admin/audit-logs (Bitácora administrativa)
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/audit-logs",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error } = H.requireRole(e, "admin")
    if (error) return error

    const logs = e.app.findRecordsByFilter("audit_logs", "id != ''", "-created", 120, 0)
    return e.json(200, {
      logs: logs.map((l) => ({
        id: l.id,
        actor: l.getString("actor"),
        entityType: l.getString("entity_type"),
        entityId: l.getString("entity_id"),
        action: l.getString("action"),
        changeSummary: l.getString("change_summary"),
        created: l.getString("created"),
      })),
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 18. POST /api/mexicanitos/admin/categories/{id}/image (DT-02 Storage Categoría)
// ---------------------------------------------------------------------------
routerAdd(
  "POST",
  "/api/mexicanitos/admin/categories/{id}/image",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "operator")
    if (error) return error

    const id = e.request.pathValue("id")
    let rec = null
    try {
      rec = e.app.findRecordById("categories", id)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Categoría no encontrada." })
    }

    const files = e.findUploadedFiles("file")
    if (!files || files.length === 0 || !files[0]) {
      return e.json(400, {
        code: "FILE_REQUIRED",
        message: "Adjunta una imagen en formato WebP, JPG o PNG (máximo 5 MB).",
      })
    }

    rec.set("image_file", files[0])
    try {
      e.app.save(rec)
    } catch (_) {
      return e.json(400, {
        code: "IMAGE_UPLOAD_ERROR",
        message: "Archivo no válido. Usa únicamente WebP, JPG o PNG de máximo 5 MB.",
      })
    }

    const imageUrl = H.resolvePublicImageUrl("categories", rec, "image_file", "image_url")
    H.writeAudit(e.app, actor, "category", rec.id, "upload_image", `Imagen subida para categoría ${rec.getString("name")}`)
    return e.json(200, { id: rec.id, imageUrl })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 19. GET /api/mexicanitos/admin/reports (Reportes comerciales reales)
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/reports",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error } = H.requireRole(e, "operator")
    if (error) return error

    const query = e.requestInfo().query || {}
    const fromDate = String(query["from"] || "").trim()
    const toDate = String(query["to"] || "").trim()

    const allOrders = e.app.findRecordsByFilter("orders", "id != ''", "-created", 3000, 0)
    const allItems = e.app.findRecordsByFilter("order_items", "id != ''", "-created", 8000, 0)
    const allPayments = e.app.findRecordsByFilter("payments", "id != ''", "-created", 3000, 0)
    const allCustomers = e.app.findRecordsByFilter("customers", "id != ''", "-created", 3000, 0)
    const allProducts = e.app.findRecordsByFilter("products", "id != ''", "name", 500, 0)
    const allCategories = e.app.findRecordsByFilter("categories", "id != ''", "display_order", 200, 0)
    const allVariants = e.app.findRecordsByFilter("product_variants", "id != ''", "price_cents", 2000, 0)

    const catNameById = {}
    for (const c of allCategories) catNameById[c.id] = c.getString("name")

    const prodCatById = {}
    const prodNameById = {}
    for (const p of allProducts) {
      prodCatById[p.id] = catNameById[p.getString("category_id")] || "Sin categoría"
      prodNameById[p.id] = p.getString("name")
    }

    const includeExpired = String(query["includeExpired"] || "") === "true"
    const filteredOrders = allOrders.filter((o) => {
      const st = o.getString("order_status")
      if (!includeExpired && st === "Caducado") return false
      const d = H.toMexicoDateStr(o.getString("created"))
      if (fromDate && d < fromDate) return false
      if (toDate && d > toDate) return false
      return true
    })

    const filteredIds = {}
    const byStatusMap = {}
    const byDateMap = {}
    let effectiveOrdersCount = 0
    let effectiveTotalCents = 0
    let deliveredTotalCents = 0
    let cancelledOrdersCount = 0
    let cancelledTotalCents = 0
    let pendingCollectionCents = 0

    const paidByOrder = {}
    for (const p of allPayments) {
      const oid = p.getString("order_id")
      paidByOrder[oid] = (paidByOrder[oid] || 0) + p.getInt("amount_cents")
    }

    for (const o of filteredOrders) {
      filteredIds[o.id] = true
      const st = o.getString("order_status")
      const total = o.getInt("total_cents")
      const dateStr = H.toMexicoDateStr(o.getString("created"))

      if (!byStatusMap[st]) byStatusMap[st] = { status: st, count: 0, totalCents: 0 }
      byStatusMap[st].count += 1
      byStatusMap[st].totalCents += total

      if (!byDateMap[dateStr]) {
        byDateMap[dateStr] = { date: dateStr, ordersCount: 0, effectiveAmountCents: 0, cancelledCount: 0 }
      }
      byDateMap[dateStr].ordersCount += 1

      if (st === "Cancelado" || st === "Caducado") {
        if (st === "Cancelado") {
          cancelledOrdersCount += 1
          cancelledTotalCents += total
          byDateMap[dateStr].cancelledCount += 1
        }
      } else {
        effectiveOrdersCount += 1
        effectiveTotalCents += total
        byDateMap[dateStr].effectiveAmountCents += total
        if (st === "Entregado" || st === "Cobrado") deliveredTotalCents += total
        const paid = paidByOrder[o.id] || 0
        pendingCollectionCents += Math.max(0, total - paid)
      }
    }

    let recordedPaymentsCents = 0
    const paymentsByMethodMap = {}
    for (const p of allPayments) {
      if (!filteredIds[p.getString("order_id")]) continue
      const amt = p.getInt("amount_cents")
      const method = p.getString("payment_method") || "Otro"
      recordedPaymentsCents += amt
      if (!paymentsByMethodMap[method]) {
        paymentsByMethodMap[method] = { method, count: 0, totalCents: 0 }
      }
      paymentsByMethodMap[method].count += 1
      paymentsByMethodMap[method].totalCents += amt
    }

    const byProductMap = {}
    const byCategoryMap = {}
    const nonCancelledIds = {}
    for (const o of filteredOrders) {
      if (o.getString("order_status") !== "Cancelado") nonCancelledIds[o.id] = true
    }

    for (const it of allItems) {
      if (!nonCancelledIds[it.getString("order_id")]) continue
      const pName = it.getString("product_name_snapshot")
      const pid = it.getString("product_id")
      const catName = prodCatById[pid] || "Otras categorías"
      const qty = it.getInt("quantity")
      const lineTotal = it.getInt("line_total_cents")

      if (!byProductMap[pName]) {
        byProductMap[pName] = { productName: pName, categoryName: catName, units: 0, revenueCents: 0 }
      }
      byProductMap[pName].units += qty
      byProductMap[pName].revenueCents += lineTotal

      if (!byCategoryMap[catName]) {
        byCategoryMap[catName] = { categoryName: catName, units: 0, revenueCents: 0 }
      }
      byCategoryMap[catName].units += qty
      byCategoryMap[catName].revenueCents += lineTotal
    }

    const recurringCustomers = allCustomers.filter((c) => c.getInt("orders_count") > 1).length
    const averageTicketCents =
      effectiveOrdersCount > 0 ? Math.round(effectiveTotalCents / effectiveOrdersCount) : 0

    const inventorySummary = {
      totalActiveVariants: allVariants.filter((v) => v.getBool("is_active")).length,
      availableVariants: allVariants.filter(
        (v) => v.getBool("is_active") && v.getString("availability_status") === "available"
      ).length,
      outOfStockVariants: allVariants
        .filter((v) => v.getBool("is_active") && v.getString("availability_status") !== "available")
        .map((v) => ({
          sku: v.getString("sku"),
          productName: prodNameById[v.getString("product_id")] || "-",
          label: v.getString("label"),
          availabilityStatus: v.getString("availability_status"),
        })),
    }

    return e.json(200, {
      summary: {
        totalOrders: filteredOrders.length,
        effectiveOrdersCount,
        effectiveTotalCents,
        deliveredTotalCents,
        cancelledOrdersCount,
        cancelledTotalCents,
        recordedPaymentsCents,
        pendingCollectionCents,
        averageTicketCents,
        totalCustomers: allCustomers.length,
        recurringCustomers,
      },
      byDate: Object.values(byDateMap).sort((a, b) => a.date.localeCompare(b.date)),
      byStatus: Object.values(byStatusMap),
      byProduct: Object.values(byProductMap).sort((a, b) => b.revenueCents - a.revenueCents),
      byCategory: Object.values(byCategoryMap).sort((a, b) => b.revenueCents - a.revenueCents),
      paymentsByMethod: Object.values(paymentsByMethodMap),
      inventorySummary,
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 20. GET /api/mexicanitos/admin/export/orders.csv (SOLO ADMINISTRADOR)
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/export/orders.csv",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "admin")
    if (error) return error

    const query = e.requestInfo().query || {}
    const statusFilter = String(query["status"] || "").trim()
    const includeExpired = String(query["includeExpired"] || "") === "true"
    const fromDate = String(query["from"] || "").trim()
    const toDate = String(query["to"] || "").trim()

    const allOrders = e.app.findRecordsByFilter("orders", "id != ''", "-created", 3000, 0)
    const esc = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`

    const lines = [
      [
        "Folio",
        "Fecha",
        "Modo",
        "Vendedor",
        "Cliente",
        "Celular",
        "Correo",
        "Subtotal_MXN",
        "Descuento_MXN",
        "Envio_MXN",
        "Total_MXN",
        "Estado_Pedido",
        "Estado_Pago",
        "Entrega",
        "Fecha_Produccion",
        "Fecha_Entrega",
      ].join(","),
    ]

    let count = 0
    for (const o of allOrders) {
      const st = o.getString("order_status")
      if (statusFilter && statusFilter !== "all") {
        if (st !== statusFilter) continue
      } else if (!includeExpired && st === "Caducado") {
        continue
      }
      const d = H.toMexicoDateStr(o.getString("created"))
      if (fromDate && d < fromDate) continue
      if (toDate && d > toDate) continue
      count += 1
      lines.push(
        [
          esc(o.getString("order_number")),
          esc(o.getString("created")),
          esc(o.getString("capture_mode")),
          esc(o.getString("seller_name")),
          esc(o.getString("customer_name_snapshot")),
          esc(o.getString("customer_phone_snapshot")),
          esc(o.getString("customer_email_snapshot")),
          (o.getInt("subtotal_cents") / 100).toFixed(2),
          (o.getInt("discount_cents") / 100).toFixed(2),
          (o.getInt("delivery_cost_cents") / 100).toFixed(2),
          (o.getInt("total_cents") / 100).toFixed(2),
          esc(st),
          esc(o.getString("payment_status")),
          esc(o.getString("delivery_method")),
          esc(o.getString("production_date")),
          esc(o.getString("delivery_date")),
        ].join(",")
      )
    }

    H.writeAudit(e.app, actor, "export_csv", "orders", "export", `Exportación CSV de ${count} pedidos`)
    e.response.header().set("Content-Type", "text/csv; charset=utf-8")
    e.response.header().set("Content-Disposition", 'attachment; filename="mexicanitos-pedidos.csv"')
    return e.string(200, "\uFEFF" + lines.join("\n"))
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 21. POST /api/mexicanitos/admin/orders/expire-overdue (SOLO ADMINISTRADOR)
// ---------------------------------------------------------------------------
routerAdd(
  "POST",
  "/api/mexicanitos/admin/orders/expire-overdue",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "admin")
    if (error) return error

    const now = new Date()
    const cutoffIso = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().replace("T", " ")
    const nowPb = now.toISOString().replace("T", " ")

    const candidates = e.app.findRecordsByFilter(
      "orders",
      "order_status = 'Pendiente de confirmación' && ((expires_at != '' && expires_at <= {:now}) || (expires_at = '' && created <= {:cutoff}))",
      "created",
      500,
      0,
      { now: nowPb, cutoff: cutoffIso }
    )

    const expiredFolios = []
    if (candidates && candidates.length > 0) {
      const histCol = e.app.findCollectionByNameOrId("order_status_history")
      for (const o of candidates) {
        o.set("order_status", "Caducado")
        e.app.save(o)

        const h = new Record(histCol)
        h.set("order_id", o.id)
        h.set("previous_status", "Pendiente de confirmación")
        h.set("new_status", "Caducado")
        h.set("changed_by", `${actor.fullName} (${actor.email})`)
        h.set("notes", "Caducado por vencimiento de 7 días sin confirmación.")
        e.app.save(h)

        expiredFolios.push(o.getString("order_number"))
      }
      H.writeAudit(
        e.app,
        actor,
        "orders",
        "batch_expire",
        "expire_overdue",
        `${expiredFolios.length} pedidos marcados como Caducado: ${expiredFolios.join(", ")}`
      )
    }

    return e.json(200, { expiredCount: expiredFolios.length, expiredFolios })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 22. POST /api/mexicanitos/admin/direct-orders (PI-MXT-003: Venta Directa autenticada)
// ---------------------------------------------------------------------------
routerAdd(
  "POST",
  "/api/mexicanitos/admin/direct-orders",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const { error, actor } = H.requireRole(e, "seller")
    if (error) return error

    let body = {}
    try {
      body = e.requestInfo().body || {}
    } catch (_) {
      return e.json(400, { code: "INVALID_JSON", message: "Solicitud inválida." })
    }

    const normalizeMxPhone = (raw) => {
      const trimmed = String(raw || "").trim()
      let digits = trimmed.replace(/\D/g, "")
      if (digits.length === 12 && digits.startsWith("52")) digits = digits.slice(2)
      else if (digits.length === 13 && digits.startsWith("521")) digits = digits.slice(3)
      if (digits.length !== 10) return { valid: false, normalized: "", formatted: "" }
      return {
        valid: true,
        normalized: `+52${digits}`,
        formatted: `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6)}`,
      }
    }

    const validateEmail = (raw) => {
      const cleaned = String(raw || "").trim()
      if (!cleaned) return { valid: true, cleaned: "" }
      if (cleaned.length > 160) return { valid: false, cleaned }
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
      return { valid: re.test(cleaned), cleaned }
    }

    const getMxDateKeyCompact = (nowDate) => {
      const mx = new Date(nowDate.getTime() - 6 * 60 * 60 * 1000)
      const y = mx.getUTCFullYear()
      const m = String(mx.getUTCMonth() + 1).padStart(2, "0")
      const d = String(mx.getUTCDate()).padStart(2, "0")
      return `${y}${m}${d}`
    }

    const onBehalfOfCustomer = body.onBehalfOfCustomer === true
    const customerIdInput = String(body.customerId || "").trim()
    const customerName = String(body.customerName || "").trim()
    const customerPhoneRaw = String(body.customerPhone || "").trim()
    const customerEmailRaw = String(body.customerEmail || "").trim()
    const customerNotes = String(body.customerNotes || "").trim().slice(0, 500)
    const internalNotes = String(body.internalNotes || "").trim().slice(0, 2000)
    const deliveryMethod = String(body.deliveryMethod || "Entrega por acordar").trim().slice(0, 80) || "Entrega por acordar"
    const dateRe = /^\d{4}-\d{2}-\d{2}$/
    const deliveryDateRaw = String(body.deliveryDate || "").trim()
    const productionDateRaw = String(body.productionDate || "").trim()
    const deliveryDate = dateRe.test(deliveryDateRaw) ? deliveryDateRaw : ""
    const productionDate = dateRe.test(productionDateRaw) ? productionDateRaw : ""
    const privacyAccepted = body.privacyAccepted === true
    const marketingConsent = body.marketingConsent === true
    const rawItems = Array.isArray(body.items) ? body.items : []
    const idempotencyKey =
      String(body.idempotencyKey || "").trim() || `ds-${actor.id}-${Date.now()}-${$security.randomString(10)}`

    const fieldErrors = {}
    if (!onBehalfOfCustomer) {
      fieldErrors.onBehalfOfCustomer =
        "Debes marcar el indicador 'A nombre del Comprador' para registrar una Venta Directa."
    }
    if (!customerName) {
      fieldErrors.customerName = "Ingresa el nombre completo del comprador."
    } else if (customerName.length > 120) {
      fieldErrors.customerName = "El nombre no debe exceder 120 caracteres."
    }

    const phone = customerPhoneRaw
      ? normalizeMxPhone(customerPhoneRaw)
      : { valid: false, normalized: "", formatted: "" }
    if (customerPhoneRaw && !phone.valid) {
      fieldErrors.customerPhone =
        "El celular debe tener exactamente 10 dígitos de México (ej. 55 1234 5678)."
    }

    const email = validateEmail(customerEmailRaw)
    if (!email.valid) {
      fieldErrors.customerEmail = "Verifica el formato del correo electrónico."
    }

    const hasValidPhone = Boolean(customerPhoneRaw && phone.valid)
    const hasValidEmail = Boolean(email.cleaned && email.valid)
    if (!hasValidPhone && !hasValidEmail && !fieldErrors.customerPhone && !fieldErrors.customerEmail) {
      fieldErrors.customerPhone =
        "Registra al menos un medio de contacto del comprador: celular (10 dígitos) o correo electrónico."
    }

    if (rawItems.length === 0 || rawItems.length > 50) {
      return e.json(400, {
        code: "INVALID_ITEMS",
        message: "Agrega entre 1 y 50 productos vigentes para registrar la Venta Directa.",
      })
    }

    if (Object.keys(fieldErrors).length > 0) {
      return e.json(400, {
        code: "VALIDATION_ERROR",
        message: "Revisa los campos marcados antes de registrar la Venta Directa.",
        fieldErrors,
      })
    }

    // Verificar idempotencia previa
    try {
      const existingOrder = e.app.findFirstRecordByFilter("orders", "idempotency_key = {:k}", {
        k: idempotencyKey,
      })
      if (existingOrder) {
        const existingItems = e.app.findRecordsByFilter("order_items", "order_id = {:oid}", "created", 100, 0, {
          oid: existingOrder.id,
        })
        const totalQty = existingItems.reduce((acc, it) => acc + it.getInt("quantity"), 0)
        return e.json(200, {
          deduplicated: true,
          order: {
            ...H.serializeOrderSummary(existingOrder, totalQty),
            items: existingItems.map((it) => ({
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
      }
    } catch (_) {}

    // Consolidar partidas
    const consolidated = []
    const byKey = {}
    for (const raw of rawItems) {
      const sku = String(raw.sku || "").trim()
      const variantCode = String(raw.variantId || "").trim()
      const qty = Number(raw.quantity)
      if ((!sku && !variantCode) || !Number.isInteger(qty) || qty < 1 || qty > 99) {
        return e.json(400, {
          code: "INVALID_ITEM",
          message: "Una de las partidas tiene cantidad o producto no válido.",
        })
      }
      const key = sku || variantCode
      if (byKey[key]) {
        byKey[key].quantity = Math.min(99, byKey[key].quantity + qty)
      } else {
        const entry = { sku, variantCode, quantity: qty }
        byKey[key] = entry
        consolidated.push(entry)
      }
    }

    let txError = null
    let createdPayload = null
    let createdOrderId = null
    let rawEditToken = ""

    try {
      e.app.runInTransaction((txApp) => {
        const validatedLines = []
        let subtotalCents = 0

        for (const item of consolidated) {
          let varRec = null
          try {
            if (item.sku) {
              varRec = txApp.findFirstRecordByFilter("product_variants", "sku = {:s}", { s: item.sku })
            }
            if (!varRec && item.variantCode) {
              varRec = txApp.findFirstRecordByFilter("product_variants", "id = {:v} || code_id = {:v}", {
                v: item.variantCode,
              })
            }
          } catch (_) {}

          if (!varRec || !varRec.getBool("is_active") || varRec.getString("availability_status") !== "available") {
            txError = {
              status: 409,
              body: {
                code: "PRODUCT_UNAVAILABLE",
                message: `La presentación ${item.sku || item.variantCode} no está disponible actualmente.`,
              },
            }
            throw new Error("ABORT_TX")
          }

          const prodRec = txApp.findRecordById("products", varRec.getString("product_id"))
          if (!prodRec || !prodRec.getBool("is_active") || prodRec.getBool("is_archived")) {
            txError = {
              status: 409,
              body: {
                code: "PRODUCT_UNAVAILABLE",
                message: `El producto ${prodRec ? prodRec.getString("name") : item.sku} no está vigente.`,
              },
            }
            throw new Error("ABORT_TX")
          }

          const unitPriceCents = varRec.getInt("price_cents")
          const lineTotalCents = unitPriceCents * item.quantity
          subtotalCents += lineTotalCents
          validatedLines.push({ prodRec, varRec, quantity: item.quantity, unitPriceCents, lineTotalCents })
        }

        const now = new Date()
        const nowIso = now.toISOString()
        const expiresAtIso = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString()
        const emailNormalized = hasValidEmail ? email.cleaned.toLowerCase() : ""
        const notificationChannel =
          hasValidPhone && hasValidEmail
            ? "email+whatsapp"
            : hasValidEmail
              ? "email"
              : "whatsapp"

        // Buscar cliente recurrente por ID, teléfono o correo; o crear nuevo
        const customersCol = txApp.findCollectionByNameOrId("customers")
        let customerRec = null
        if (customerIdInput) {
          try {
            customerRec = txApp.findRecordById("customers", customerIdInput)
          } catch (_) {}
        }
        if (!customerRec && hasValidPhone) {
          try {
            customerRec = txApp.findFirstRecordByFilter("customers", "phone_normalized = {:p}", {
              p: phone.normalized,
            })
          } catch (_) {}
        }
        if (!customerRec && emailNormalized) {
          try {
            customerRec = txApp.findFirstRecordByFilter("customers", "email_normalized = {:em}", {
              em: emailNormalized,
            })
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

        // Folio consecutivo diario compartido con tienda pública
        const dateKey = getMxDateKeyCompact(now)
        const countersCol = txApp.findCollectionByNameOrId("order_counters")
        let counterRec = null
        try {
          counterRec = txApp.findFirstRecordByFilter("order_counters", "date_key = {:dk}", { dk: dateKey })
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
        rawEditToken = $security.randomString(40)
        const editTokenHash = $security.sha256(rawEditToken)

        const ordersCol = txApp.findCollectionByNameOrId("orders")
        const orderRec = new Record(ordersCol)
        orderRec.set("order_number", orderNumber)
        orderRec.set("customer_id", customerRec.id)
        orderRec.set("capture_mode", "vendedor")
        orderRec.set("order_origin", "direct_sale")
        orderRec.set("on_behalf_of_customer", true)
        orderRec.set("seller_name", actor.fullName)
        orderRec.set("seller_user_id", actor.id)
        orderRec.set("customer_name_snapshot", customerName)
        orderRec.set("customer_phone_snapshot", hasValidPhone ? phone.formatted : "")
        orderRec.set("customer_email_snapshot", hasValidEmail ? email.cleaned : "")
        orderRec.set("subtotal_cents", subtotalCents)
        orderRec.set("discount_cents", 0)
        orderRec.set("delivery_cost_cents", 0)
        orderRec.set("total_cents", subtotalCents)
        orderRec.set("currency", "MXN")
        // PI-MXT-003: Venta Directa siempre inicia en Confirmado (aún si falta consentimiento de datos personales)
        orderRec.set("order_status", "Confirmado")
        orderRec.set("payment_status", "Pendiente")
        orderRec.set("delivery_method", deliveryMethod)
        orderRec.set("delivery_date", deliveryDate)
        orderRec.set("production_date", productionDate)
        orderRec.set("edit_token_hash", editTokenHash)
        orderRec.set("expires_at", expiresAtIso)
        orderRec.set("notification_channel", notificationChannel)
        orderRec.set("customer_notes", customerNotes)
        orderRec.set("internal_notes", internalNotes)
        orderRec.set("idempotency_key", idempotencyKey)
        txApp.save(orderRec)
        createdOrderId = orderRec.id

        const itemsCol = txApp.findCollectionByNameOrId("order_items")
        const savedItems = []
        let totalQty = 0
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
          savedItems.push(itemRec)
          totalQty += line.quantity
        }

        const histCol = txApp.findCollectionByNameOrId("order_status_history")
        const histRec = new Record(histCol)
        histRec.set("order_id", orderRec.id)
        histRec.set("previous_status", "")
        histRec.set("new_status", "Confirmado")
        histRec.set("changed_by", `${actor.fullName} <${actor.email}> (${actor.role})`)
        histRec.set(
          "notes",
          `Venta Directa registrada a nombre del Comprador. Consentimiento de datos: ${
            privacyAccepted ? "otorgado" : "pendiente"
          }.`
        )
        txApp.save(histRec)

        // Registro explícito de consentimiento (true o false) para trazabilidad ARCO
        const consentsCol = txApp.findCollectionByNameOrId("privacy_consents")
        const privacyRec = new Record(consentsCol)
        privacyRec.set("customer_id", customerRec.id)
        privacyRec.set("order_id", orderRec.id)
        privacyRec.set("privacy_notice_version", "v1.0-borrador")
        privacyRec.set("consent_type", "privacy_notice")
        privacyRec.set("consent_given", privacyAccepted)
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

        H.writeAudit(
          txApp,
          actor,
          "order",
          orderNumber,
          "direct_sale_created",
          `Venta Directa ${orderNumber} a nombre de ${customerName} (${savedItems.length} partidas, ${subtotalCents} cts, privacidad=${privacyAccepted}).`
        )

        createdPayload = {
          ...H.serializeOrderSummary(orderRec, totalQty),
          privacyConsentGiven: privacyAccepted,
          editToken: rawEditToken,
          items: savedItems.map((it) => ({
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
      if (txError) return e.json(txError.status, txError.body)
      return e.json(500, {
        code: "DIRECT_ORDER_SAVE_ERROR",
        message: "No fue posible guardar la Venta Directa. Intenta nuevamente.",
      })
    }

    // Notificación opcional por correo vía SMTP nativo (no bloqueante)
    let emailNotificationStatus = "skipped"
    if (hasValidEmail && createdPayload && createdOrderId) {
      try {
        const smtpSettings = e.app.settings().smtp
        const notifCol = e.app.findCollectionByNameOrId("notifications")
        const notifRec = new Record(notifCol)
        notifRec.set("order_id", createdOrderId)
        notifRec.set("notification_type", "order_confirmation_email")
        notifRec.set("recipient", email.cleaned)
        if (smtpSettings && smtpSettings.enabled) {
          const senderAddr = e.app.settings().meta.senderAddress || "info@mexicanitos.mx"
          const senderName = e.app.settings().meta.senderName || "Mexicanitos de Autor"
          const appBase = String(e.app.settings().meta.appURL || "https://mexicanitos.mx").replace(/\/$/, "")
          const manageUrl = `${appBase}/mi-pedido?token=${rawEditToken}`
          const msg = new MailerMessage({
            from: { address: senderAddr, name: senderName },
            to: [{ address: email.cleaned, name: customerName }],
            subject: `Confirmación de tu pedido ${createdPayload.orderNumber} — Mexicanitos de Autor`,
            html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a1a1a;">
              <h2 style="color:#8E6F36;">¡Gracias por elegir Mexicanitos de Autor!</h2>
              <p>Hola <strong>${customerName}</strong>, ${actor.fullName} registró tu pedido con folio <strong>${createdPayload.orderNumber}</strong> en estatus <strong>Confirmado</strong>.</p>
              <p>Importe total: <strong>$${(createdPayload.totalCents / 100).toFixed(2)} MXN</strong>.</p>
              <p>Enlace temporal para consultar o modificar antes de producción: <a href="${manageUrl}">${manageUrl}</a></p>
            </div>`,
          })
          try {
            e.app.newMailClient().send(msg)
            emailNotificationStatus = "sent"
            notifRec.set("status", "sent")
            notifRec.set("attempts", 1)
          } catch (_) {
            emailNotificationStatus = "failed"
            notifRec.set("status", "failed")
            notifRec.set("attempts", 1)
          }
        } else {
          notifRec.set("status", "skipped")
          notifRec.set("attempts", 0)
        }
        e.app.save(notifRec)
      } catch (_) {}
    }

    createdPayload.emailNotificationStatus = emailNotificationStatus

    return e.json(201, {
      deduplicated: false,
      order: createdPayload,
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)
