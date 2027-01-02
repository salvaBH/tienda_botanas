/**
 * Motor compartido de Órdenes de Producción (PI-MXT-001 EV Envases y base para PI-MXT-002 PT).
 * Archivo CommonJS (NO .pb.js) cargado explícitamente con require() en cada ruta/cron.
 */

const H = require(`${__hooks}/admin_helpers.js`)

const VALID_OP_STATUSES = ["generada", "en_proceso", "completada", "cancelada"]
const OP_TRANSITIONS = {
  generada: ["en_proceso", "completada", "cancelada"],
  en_proceso: ["completada", "cancelada"],
  completada: [],
  cancelada: [],
}

function getTomorrowMexicoDateKey(nowDate) {
  const base = nowDate || new Date()
  const tomorrow = new Date(base.getTime() + 24 * 60 * 60 * 1000)
  return H.getMexicoDateKey(tomorrow)
}

function inferContainerType(presentation) {
  const s = String(presentation || "").toLowerCase()
  if (s.includes("frasco")) return "Frasco"
  if (s.includes("charola")) return "Charola"
  if (s.includes("caja")) return "Caja"
  if (s.includes("bolsa")) return "Bolsa"
  return "Envase"
}

function computeTotalGrams(netContent, unit, quantity) {
  const n = Number(netContent) || 0
  const q = Number(quantity) || 0
  const u = String(unit || "").trim().toLowerCase()
  if (u === "kg") return Math.round(n * 1000 * q)
  if (u === "g" || u === "gr" || u === "grs") return Math.round(n * q)
  return 0
}

/**
 * Encuentra pedidos elegibles para una OP (EV o PT) sin duplicados.
 * - PT toma pedidos en estatus `Confirmado` sin `pt_production_order_id`.
 * - EV toma pedidos en `Confirmado` (o `Orden Producción PT` si PT corrió antes) sin `ev_production_order_id`.
 * - Si un pedido tiene `production_date` explícita, solo entra cuando coincide con `targetDate`.
 * - Si un pedido NO tiene `production_date` (`""`), entra en este corte y se le asigna `targetDate`.
 */
function findEligibleOrdersForProduction(app, orderType, targetDate) {
  const linkField = orderType === "PT" ? "pt_production_order_id" : "ev_production_order_id"
  const statusFilter =
    orderType === "PT"
      ? "order_status = 'Confirmado'"
      : "(order_status = 'Confirmado' || order_status = 'Orden Producción PT')"
  const candidates = app.findRecordsByFilter(
    "orders",
    statusFilter,
    "created",
    1000,
    0
  )
  const eligible = []
  for (const o of candidates) {
    if (o.getString(linkField)) continue
    const pd = o.getString("production_date").trim()
    if (pd && targetDate && pd !== targetDate) continue
    eligible.push(o)
  }
  return eligible
}

function serializeProductionOrder(rec) {
  const foliosStr = rec.getString("source_order_numbers") || ""
  const status = rec.getString("status") || "generada"
  return {
    id: rec.id,
    code: rec.getString("code"),
    orderType: rec.getString("order_type"),
    productionDate: rec.getString("production_date"),
    triggerMode: rec.getString("trigger_mode"),
    status,
    sourceOrdersCount: rec.getInt("source_orders_count"),
    sourceOrderNumbers: foliosStr ? foliosStr.split(",").map((s) => s.trim()).filter(Boolean) : [],
    totalContainers: rec.getInt("total_containers"),
    totalGrams: rec.getInt("total_grams"),
    notes: rec.getString("notes") || "",
    createdBy: rec.getString("created_by") || "",
    allowedNextStatuses: OP_TRANSITIONS[status] || [],
    created: rec.getString("created"),
    updated: rec.getString("updated"),
  }
}

function serializeProductionOrderItem(it) {
  return {
    id: it.id,
    productionOrderId: it.getString("production_order_id"),
    familyId: it.getString("family_id") || "",
    familyName: it.getString("family_name"),
    familyOrder: it.getInt("family_order"),
    productId: it.getString("product_id") || "",
    productName: it.getString("product_name"),
    variantId: it.getString("variant_id") || "",
    sku: it.getString("sku") || "",
    presentation: it.getString("presentation"),
    containerType: it.getString("container_type") || "Envase",
    netContent: it.getFloat("net_content"),
    unit: it.getString("unit") || "g",
    quantity: it.getInt("quantity"),
    totalGrams: it.getInt("total_grams"),
  }
}

/**
 * Agrupa partidas serializadas por las 5 familias oficiales respetando `familyOrder`,
 * calcula resumen por tipo de envase (EV) y acumula materia prima a granel por producto (PT).
 */
function buildProductionBreakdown(items) {
  const byFamilyMap = {}
  const byContainerMap = {}
  const byProductMap = {}

  for (const it of items) {
    const famKey = it.familyName || "Sin familia"
    if (!byFamilyMap[famKey]) {
      byFamilyMap[famKey] = {
        familyId: it.familyId,
        familyName: famKey,
        familyOrder: it.familyOrder || 99,
        totalContainers: 0,
        totalGrams: 0,
        items: [],
      }
    }
    byFamilyMap[famKey].totalContainers += it.quantity
    byFamilyMap[famKey].totalGrams += it.totalGrams
    byFamilyMap[famKey].items.push(it)

    const cType = it.containerType || "Envase"
    byContainerMap[cType] = (byContainerMap[cType] || 0) + it.quantity

    const prodKey = it.productId || it.productName
    if (!byProductMap[prodKey]) {
      byProductMap[prodKey] = {
        familyName: famKey,
        familyOrder: it.familyOrder || 99,
        productId: it.productId,
        productName: it.productName,
        totalUnits: 0,
        totalGrams: 0,
        presentationsCount: 0,
      }
    }
    byProductMap[prodKey].totalUnits += it.quantity
    byProductMap[prodKey].totalGrams += it.totalGrams
    byProductMap[prodKey].presentationsCount += 1
  }

  const families = Object.values(byFamilyMap).sort((a, b) => {
    if (a.familyOrder !== b.familyOrder) return a.familyOrder - b.familyOrder
    return a.familyName.localeCompare(b.familyName)
  })
  for (const f of families) {
    f.items.sort((a, b) => {
      const pCmp = a.productName.localeCompare(b.productName)
      if (pCmp !== 0) return pCmp
      return a.presentation.localeCompare(b.presentation)
    })
  }

  const containerSummary = Object.keys(byContainerMap)
    .sort()
    .map((containerType) => ({
      containerType,
      quantity: byContainerMap[containerType],
    }))

  const productTotals = Object.values(byProductMap).sort((a, b) => {
    if (a.familyOrder !== b.familyOrder) return a.familyOrder - b.familyOrder
    return a.productName.localeCompare(b.productName)
  })

  return { families, containerSummary, productTotals }
}

/**
 * Genera una Orden de Producción (EV o PT) de manera atómica evitando duplicados.
 */
function generateProductionOrder(app, opts) {
  const orderType = opts.orderType === "PT" ? "PT" : "EV"
  const dateRe = /^\d{4}-\d{2}-\d{2}$/
  const targetDate =
    opts.productionDate && dateRe.test(String(opts.productionDate).trim())
      ? String(opts.productionDate).trim()
      : getTomorrowMexicoDateKey(new Date())
  const triggerMode = opts.triggerMode === "auto_16h" ? "auto_16h" : "manual"
  const notes = String(opts.notes || "").trim().slice(0, 1000)
  const actor = opts.actor || null
  const createdBy = actor
    ? `${actor.fullName} <${actor.email}> (${actor.role})`
    : "system:cron_16h"
  const linkField = orderType === "PT" ? "pt_production_order_id" : "ev_production_order_id"

  let result = { created: false, reason: "NO_ELIGIBLE_ORDERS", productionOrder: null, items: [] }

  app.runInTransaction((txApp) => {
    const eligibleOrders = findEligibleOrdersForProduction(txApp, orderType, targetDate)
    if (eligibleOrders.length === 0) {
      result = {
        created: false,
        reason: "NO_ELIGIBLE_ORDERS",
        message: `No hay pedidos confirmados pendientes para generar Orden de Producción ${orderType} en la fecha ${targetDate}.`,
        productionOrder: null,
        items: [],
      }
      return
    }

    // Precargar catálogo registrado (Regla Fuera de alcance: solo productos y gramajes registrados)
    const categories = txApp.findRecordsByFilter("categories", "id != ''", "display_order", 100, 0)
    const catById = {}
    for (const c of categories) {
      catById[c.id] = {
        id: c.id,
        name: c.getString("name"),
        displayOrder: c.getInt("display_order") || 99,
      }
    }

    const products = txApp.findRecordsByFilter("products", "id != ''", "name", 500, 0)
    const prodById = {}
    for (const p of products) {
      prodById[p.id] = p
    }

    const variants = txApp.findRecordsByFilter("product_variants", "id != ''", "sku", 2500, 0)
    const varById = {}
    const varBySku = {}
    for (const v of variants) {
      varById[v.id] = v
      const sku = v.getString("sku")
      if (sku) varBySku[sku] = v
    }

    // Acumular cantidades por (familia, producto, variante registrada)
    const aggMap = {}
    const includedOrders = []

    for (const o of eligibleOrders) {
      const orderItems = txApp.findRecordsByFilter(
        "order_items",
        "order_id = {:oid}",
        "created",
        100,
        0,
        { oid: o.id }
      )

      let orderHasRegisteredItem = false
      for (const oi of orderItems) {
        const varRec = varById[oi.getString("variant_id")] || varBySku[oi.getString("sku_snapshot")]
        if (!varRec) continue
        const prodRec = prodById[varRec.getString("product_id")] || prodById[oi.getString("product_id")]
        if (!prodRec) continue

        orderHasRegisteredItem = true
        const catInfo = catById[prodRec.getString("category_id")] || {
          id: "",
          name: "Sin familia",
          displayOrder: 99,
        }
        const qty = oi.getInt("quantity")
        if (qty <= 0) continue

        const presentation = varRec.getString("label") || oi.getString("presentation_snapshot")
        const netContent = varRec.getFloat("net_content")
        const unit = varRec.getString("unit") || "g"
        const key = `${catInfo.id}|${prodRec.id}|${varRec.id}`

        if (!aggMap[key]) {
          aggMap[key] = {
            familyId: catInfo.id,
            familyName: catInfo.name,
            familyOrder: catInfo.displayOrder,
            productId: prodRec.id,
            productName: prodRec.getString("name"),
            variantId: varRec.id,
            sku: varRec.getString("sku") || oi.getString("sku_snapshot"),
            presentation,
            containerType: inferContainerType(presentation),
            netContent,
            unit,
            quantity: 0,
            totalGrams: 0,
          }
        }
        aggMap[key].quantity += qty
        aggMap[key].totalGrams += computeTotalGrams(netContent, unit, qty)
      }

      if (orderHasRegisteredItem) {
        includedOrders.push(o)
      }
    }

    const aggList = Object.values(aggMap)
    if (aggList.length === 0 || includedOrders.length === 0) {
      result = {
        created: false,
        reason: "NO_REGISTERED_ITEMS",
        message: "Los pedidos pendientes no contienen productos o gramajes registrados vigentes.",
        productionOrder: null,
        items: [],
      }
      return
    }

    // Calcular folio consecutivo OP-EV-YYYYMMDD-001 (o OP-PT-YYYYMMDD-001)
    const compactDate = targetDate.replace(/-/g, "")
    const prefix = `OP-${orderType}-${compactDate}-`
    const existingSameDay = txApp.findRecordsByFilter(
      "production_orders",
      "order_type = {:t} && production_date = {:d}",
      "created",
      200,
      0,
      { t: orderType, d: targetDate }
    )
    const nextSeq = (existingSameDay ? existingSameDay.length : 0) + 1
    const opCode = `${prefix}${String(nextSeq).padStart(3, "0")}`

    let totalContainers = 0
    let totalGrams = 0
    for (const row of aggList) {
      totalContainers += row.quantity
      totalGrams += row.totalGrams
    }

    const folios = includedOrders.map((o) => o.getString("order_number"))

    const opCol = txApp.findCollectionByNameOrId("production_orders")
    const opRec = new Record(opCol)
    opRec.set("code", opCode)
    opRec.set("order_type", orderType)
    opRec.set("production_date", targetDate)
    opRec.set("trigger_mode", triggerMode)
    opRec.set("status", "generada")
    opRec.set("source_orders_count", includedOrders.length)
    opRec.set("source_order_numbers", folios.join(", ").slice(0, 4000))
    opRec.set("total_containers", totalContainers)
    opRec.set("total_grams", totalGrams)
    opRec.set("notes", notes)
    opRec.set("created_by", createdBy)
    txApp.save(opRec)

    // Ordenar partidas por familia -> producto -> presentación
    aggList.sort((a, b) => {
      if (a.familyOrder !== b.familyOrder) return a.familyOrder - b.familyOrder
      const pCmp = a.productName.localeCompare(b.productName)
      if (pCmp !== 0) return pCmp
      return a.presentation.localeCompare(b.presentation)
    })

    const opItemsCol = txApp.findCollectionByNameOrId("production_order_items")
    const savedItems = []
    for (const row of aggList) {
      const itRec = new Record(opItemsCol)
      itRec.set("production_order_id", opRec.id)
      itRec.set("family_id", row.familyId)
      itRec.set("family_name", row.familyName)
      itRec.set("family_order", row.familyOrder)
      itRec.set("product_id", row.productId)
      itRec.set("product_name", row.productName)
      itRec.set("variant_id", row.variantId)
      itRec.set("sku", row.sku)
      itRec.set("presentation", row.presentation)
      itRec.set("container_type", row.containerType)
      itRec.set("net_content", row.netContent)
      itRec.set("unit", row.unit)
      itRec.set("quantity", row.quantity)
      itRec.set("total_grams", row.totalGrams)
      txApp.save(itRec)
      savedItems.push(serializeProductionOrderItem(itRec))
    }

    // Marcar pedidos incluidos para evitar duplicados en futuras generaciones
    const histCol = txApp.findCollectionByNameOrId("order_status_history")
    for (const o of includedOrders) {
      o.set(linkField, opRec.id)
      if (!o.getString("production_date")) {
        o.set("production_date", targetDate)
      }
      if (orderType === "PT") {
        const prev = o.getString("order_status")
        o.set("order_status", "Orden Producción PT")
        const hRec = new Record(histCol)
        hRec.set("order_id", o.id)
        hRec.set("previous_status", prev)
        hRec.set("new_status", "Orden Producción PT")
        hRec.set("changed_by", createdBy)
        hRec.set("notes", `Incluido en Orden de Producción PT ${opCode} (fecha ${targetDate}).`)
        txApp.save(hRec)
      }
      txApp.save(o)
    }

    H.writeAudit(
      txApp,
      actor,
      "production_order",
      opCode,
      `generated_${orderType.toLowerCase()}`,
      `Orden ${opCode} (${triggerMode}) para ${targetDate}: ${includedOrders.length} pedidos (${folios.join(", ")}), ${totalContainers} envases, ${totalGrams} g.`
    )

    result = {
      created: true,
      productionOrder: serializeProductionOrder(opRec),
      items: savedItems,
    }
  })

  return result
}

module.exports = {
  VALID_OP_STATUSES,
  OP_TRANSITIONS,
  getTomorrowMexicoDateKey,
  findEligibleOrdersForProduction,
  serializeProductionOrder,
  serializeProductionOrderItem,
  buildProductionBreakdown,
  generateProductionOrder,
}
