/// <reference path="../pb_data/types.d.ts" />

/**
 * Endpoints administrativos y Cron diario de Órdenes de Producción (PI-MXT-001 EV Envases).
 * - Acceso estricto para Operador y Administrador (`H.requireRole(e, "operator")`).
 * - Bloqueado con 403 para Vendedor y 401/403 para público.
 * - Cron automático diario a las 16:00 h CDMX (22:00 UTC) para el día siguiente.
 */

// ---------------------------------------------------------------------------
// 1. GET /api/mexicanitos/admin/production-orders
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/production-orders",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const P = require(`${__hooks}/production_helpers.js`)
    const { error } = H.requireRole(e, "operator")
    if (error) return error

    const q = (e.requestInfo().query || {})
    const typeFilter = String(q["type"] || "").trim().toUpperCase()
    const dateFilter = String(q["date"] || "").trim()
    const statusFilter = String(q["status"] || "").trim()

    const records = e.app.findRecordsByFilter("production_orders", "id != ''", "-created", 300, 0)
    const orders = records
      .filter((r) => {
        if (typeFilter && typeFilter !== "ALL" && r.getString("order_type") !== typeFilter) return false
        if (dateFilter && r.getString("production_date") !== dateFilter) return false
        if (statusFilter && statusFilter !== "all" && r.getString("status") !== statusFilter) return false
        return true
      })
      .map((r) => P.serializeProductionOrder(r))

    return e.json(200, {
      defaultTargetDate: P.getTomorrowMexicoDateKey(new Date()),
      orders,
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 2. GET /api/mexicanitos/admin/production-orders/pending
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/production-orders/pending",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const P = require(`${__hooks}/production_helpers.js`)
    const { error } = H.requireRole(e, "operator")
    if (error) return error

    const q = (e.requestInfo().query || {})
    const orderType = String(q["type"] || "EV").trim().toUpperCase() === "PT" ? "PT" : "EV"
    const dateRe = /^\d{4}-\d{2}-\d{2}$/
    const requestedDate = String(q["date"] || "").trim()
    const targetDate = dateRe.test(requestedDate)
      ? requestedDate
      : P.getTomorrowMexicoDateKey(new Date())

    const eligible = P.findEligibleOrdersForProduction(e.app, orderType, targetDate)
    return e.json(200, {
      orderType,
      targetDate,
      pendingCount: eligible.length,
      pendingFolios: eligible.map((o) => o.getString("order_number")),
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 3. GET /api/mexicanitos/admin/production-orders/{id}
// ---------------------------------------------------------------------------
routerAdd(
  "GET",
  "/api/mexicanitos/admin/production-orders/{id}",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const P = require(`${__hooks}/production_helpers.js`)
    const { error } = H.requireRole(e, "operator")
    if (error) return error

    const opId = e.request.pathValue("id")
    let opRec = null
    try {
      opRec = e.app.findRecordById("production_orders", opId)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Orden de producción no encontrada." })
    }

    const rawItems = e.app.findRecordsByFilter(
      "production_order_items",
      "production_order_id = {:oid}",
      "family_order,product_name",
      1000,
      0,
      { oid: opRec.id }
    )
    const items = rawItems.map((it) => P.serializeProductionOrderItem(it))
    const breakdown = P.buildProductionBreakdown(items)

    return e.json(200, {
      order: P.serializeProductionOrder(opRec),
      items,
      families: breakdown.families,
      containerSummary: breakdown.containerSummary,
      productTotals: breakdown.productTotals,
    })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 4. POST /api/mexicanitos/admin/production-orders/generate (Generación manual)
// ---------------------------------------------------------------------------
routerAdd(
  "POST",
  "/api/mexicanitos/admin/production-orders/generate",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const P = require(`${__hooks}/production_helpers.js`)
    const { error, actor } = H.requireRole(e, "operator")
    if (error) return error

    let body = {}
    try {
      body = e.requestInfo().body || {}
    } catch (_) {
      return e.json(400, { code: "INVALID_JSON", message: "Solicitud inválida." })
    }

    const orderType = String(body.orderType || "EV").trim().toUpperCase()
    if (orderType !== "EV" && orderType !== "PT") {
      return e.json(400, {
        code: "INVALID_ORDER_TYPE",
        message: "El tipo de orden de producción debe ser EV o PT.",
      })
    }

    const dateRe = /^\d{4}-\d{2}-\d{2}$/
    const productionDate = String(body.productionDate || "").trim()
    if (productionDate && !dateRe.test(productionDate)) {
      return e.json(400, {
        code: "INVALID_DATE",
        message: "La fecha de producción debe tener formato AAAA-MM-DD.",
      })
    }

    const notes = String(body.notes || "").trim().slice(0, 1000)

    try {
      const res = P.generateProductionOrder(e.app, {
        orderType,
        productionDate: productionDate || P.getTomorrowMexicoDateKey(new Date()),
        triggerMode: "manual",
        actor,
        notes,
      })

      if (!res.created) {
        return e.json(200, {
          created: false,
          reason: res.reason,
          message: res.message,
        })
      }

      const breakdown = P.buildProductionBreakdown(res.items)
      return e.json(201, {
        created: true,
        order: res.productionOrder,
        items: res.items,
        families: breakdown.families,
        containerSummary: breakdown.containerSummary,
        productTotals: breakdown.productTotals,
      })
    } catch (_) {
      return e.json(500, {
        code: "PRODUCTION_ORDER_ERROR",
        message: "No fue posible generar la Orden de Producción. Intenta nuevamente.",
      })
    }
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 5. PATCH /api/mexicanitos/admin/production-orders/{id}/status
// ---------------------------------------------------------------------------
routerAdd(
  "PATCH",
  "/api/mexicanitos/admin/production-orders/{id}/status",
  (e) => {
    const H = require(`${__hooks}/admin_helpers.js`)
    const P = require(`${__hooks}/production_helpers.js`)
    const { error, actor } = H.requireRole(e, "operator")
    if (error) return error

    const opId = e.request.pathValue("id")
    const body = e.requestInfo().body || {}
    const newStatus = String(body.newStatus || "").trim()

    let opRec = null
    try {
      opRec = e.app.findRecordById("production_orders", opId)
    } catch (_) {
      return e.json(404, { code: "NOT_FOUND", message: "Orden de producción no encontrada." })
    }

    const currentStatus = opRec.getString("status")
    const allowed = P.OP_TRANSITIONS[currentStatus] || []
    if (!allowed.includes(newStatus)) {
      return e.json(400, {
        code: "INVALID_STATUS_TRANSITION",
        message: `No se puede cambiar la orden de "${currentStatus}" a "${newStatus}".`,
      })
    }

    e.app.runInTransaction((txApp) => {
      const txOp = txApp.findRecordById("production_orders", opRec.id)
      txOp.set("status", newStatus)
      txApp.save(txOp)

      // Si se cancela la OP, liberar los pedidos vinculados para poder re-incluirlos
      if (newStatus === "cancelada") {
        const orderType = txOp.getString("order_type")
        const linkField = orderType === "PT" ? "pt_production_order_id" : "ev_production_order_id"
        const linkedOrders = txApp.findRecordsByFilter(
          "orders",
          `${linkField} = {:opid}`,
          "created",
          1000,
          0,
          { opid: txOp.id }
        )
        const histCol = txApp.findCollectionByNameOrId("order_status_history")
        for (const o of linkedOrders) {
          o.set(linkField, "")
          if (orderType === "PT" && o.getString("order_status") === "Orden Producción PT") {
            o.set("order_status", "Confirmado")
            const hRec = new Record(histCol)
            hRec.set("order_id", o.id)
            hRec.set("previous_status", "Orden Producción PT")
            hRec.set("new_status", "Confirmado")
            hRec.set("changed_by", `${actor.fullName} <${actor.email}> (${actor.role})`)
            hRec.set("notes", `Liberado por cancelación de Orden PT ${txOp.getString("code")}.`)
            txApp.save(hRec)
          }
          txApp.save(o)
        }
      }

      H.writeAudit(
        txApp,
        actor,
        "production_order",
        txOp.getString("code"),
        "status_change",
        `Orden ${txOp.getString("code")}: ${currentStatus} -> ${newStatus}`
      )
      opRec = txOp
    })

    return e.json(200, { order: P.serializeProductionOrder(opRec) })
  },
  $apis.requireAuth("_superusers", "admin_users")
)

// ---------------------------------------------------------------------------
// 6. CRON diario 4:00 PM CDMX (22:00 UTC): Generación automática OP EV Envases
// ---------------------------------------------------------------------------
cronAdd("mxt_auto_production_ev_16h", "0 22 * * *", () => {
  try {
    const P = require(`${__hooks}/production_helpers.js`)
    const targetDate = P.getTomorrowMexicoDateKey(new Date())
    P.generateProductionOrder($app, {
      orderType: "EV",
      productionDate: targetDate,
      triggerMode: "auto_16h",
      actor: null,
      notes: "Generación automática diaria (corte 16:00 h CDMX).",
    })
  } catch (_) {}
})

// ---------------------------------------------------------------------------
// 7. CRON diario 4:01 PM CDMX (22:01 UTC): Generación automática OP PT Producto Terminado
//    Corre 1 minuto después de EV para asegurar que EV ya capturó todos los pedidos Confirmados
//    antes de que PT los avance a estatus "Orden Producción PT".
// ---------------------------------------------------------------------------
cronAdd("mxt_auto_production_pt_16h", "1 22 * * *", () => {
  try {
    const P = require(`${__hooks}/production_helpers.js`)
    const targetDate = P.getTomorrowMexicoDateKey(new Date())
    P.generateProductionOrder($app, {
      orderType: "PT",
      productionDate: targetDate,
      triggerMode: "auto_16h",
      actor: null,
      notes: "Generación automática diaria PT (corte 16:01 h CDMX).",
    })
  } catch (_) {}
})
