/**
 * Utilidades compartidas del Panel Administrativo de Tienda Mexicanitos (Fase 3).
 * Archivo CommonJS (NO .pb.js) cargado explícitamente con require() dentro de cada ruta.
 */

const ORDER_TRANSITIONS = {
  "Pendiente de confirmación": ["Pago anticipado", "Confirmado", "Caducado", "Cancelado"],
  "Pago anticipado": ["Confirmado", "Orden Producción PT", "Cancelado"],
  "Confirmado": ["Orden Producción PT", "En preparación", "Empacado", "Cancelado"],
  "Orden Producción PT": ["Empacado", "Cancelado"],
  "Empacado": ["Entregado", "Cobrado", "Cancelado"],
  "En preparación": ["Listo para entrega", "Empacado", "Cancelado"],
  "Listo para entrega": ["En entrega", "Entregado", "Cobrado", "Cancelado"],
  "En entrega": ["Entregado", "Cobrado", "Cancelado"],
  "Entregado": ["Cobrado"],
  "Cobrado": [],
  "Caducado": [],
  "Cancelado": [],
}

const VALID_AVAILABILITY = [
  "available",
  "out_of_stock",
  "temporarily_unavailable",
  "no_vigente",
  "futura",
]
const VALID_CATALOG_STATUS = ["vigente", "no_vigente", "futura"]
const VALID_PAYMENT_STATUS = ["Pendiente", "Parcial", "Pagado", "Reembolsado"]

const VALID_ROLES = ["admin", "operator", "seller"]

function normalizeRole(raw) {
  const val = String(raw || "").trim().toLowerCase()
  if (val === "admin") return "admin"
  if (val === "seller") return "seller"
  return "operator"
}

function getActorInfo(e) {
  const auth = e.auth
  if (!auth) return null
  const colName = auth.collection().name
  if (colName === "_superusers") {
    return {
      id: auth.id,
      email: auth.getString("email"),
      fullName: "Superadmin",
      role: "admin",
      isSuperuser: true,
      collection: "_superusers",
    }
  }
  if (colName === "admin_users") {
    if (!auth.getBool("is_active")) return null
    const role = normalizeRole(auth.getString("role"))
    return {
      id: auth.id,
      email: auth.getString("email"),
      fullName: auth.getString("full_name") || auth.getString("email"),
      role,
      isSuperuser: false,
      collection: "admin_users",
    }
  }
  return null
}

function requireRole(e, requiredRole) {
  const actor = getActorInfo(e)
  if (!actor) {
    return {
      error: e.json(401, {
        code: "UNAUTHORIZED",
        message: "Tu sesión administrativa no es válida o ha expirado.",
      }),
      actor: null,
    }
  }
  if (requiredRole === "admin" && actor.role !== "admin") {
    return {
      error: e.json(403, {
        code: "FORBIDDEN_ROLE",
        message: "Esta acción requiere permisos de Administrador.",
      }),
      actor: null,
    }
  }
  if (requiredRole === "operator" && actor.role !== "admin" && actor.role !== "operator") {
    return {
      error: e.json(403, {
        code: "FORBIDDEN_ROLE",
        message: "Esta acción requiere permisos de Operador o Administrador.",
      }),
      actor: null,
    }
  }
  return { error: null, actor }
}

function writeAudit(app, actor, entityType, entityId, action, changeSummary) {
  try {
    const col = app.findCollectionByNameOrId("audit_logs")
    const rec = new Record(col)
    rec.set("actor", actor ? `${actor.fullName} <${actor.email}> (${actor.role})` : "system")
    rec.set("entity_type", String(entityType || "unknown").slice(0, 60))
    rec.set("entity_id", String(entityId || "-").slice(0, 60))
    rec.set("action", String(action || "update").slice(0, 60))
    rec.set("change_summary", String(changeSummary || "").slice(0, 1000))
    app.save(rec)
  } catch (_) {}
}

function resolvePublicImageUrl(collectionName, rec, fileField, urlField) {
  const fileName = rec.getString(fileField)
  if (fileName) {
    return `/api/files/${collectionName}/${rec.id}/${fileName}`
  }
  return rec.getString(urlField) || ""
}

function slugify(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140)
}

function getMexicoDateKey(dateObj) {
  const d = dateObj || new Date()
  const mx = new Date(d.getTime() - 6 * 60 * 60 * 1000)
  const y = mx.getUTCFullYear()
  const m = String(mx.getUTCMonth() + 1).padStart(2, "0")
  const day = String(mx.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function toMexicoDateStr(isoStr) {
  if (!isoStr) return ""
  const parsed = new Date(String(isoStr).replace(" ", "T"))
  if (isNaN(parsed.getTime())) return String(isoStr).slice(0, 10)
  return getMexicoDateKey(parsed)
}

function serializeOrderSummary(o, itemsCount) {
  return {
    id: o.id,
    orderNumber: o.getString("order_number"),
    customerId: o.getString("customer_id"),
    captureMode: o.getString("capture_mode"),
    orderOrigin: o.getString("order_origin") || (o.getString("capture_mode") === "vendedor" ? "direct_sale" : "storefront"),
    onBehalfOfCustomer: o.getBool("on_behalf_of_customer"),
    sellerName: o.getString("seller_name") || "",
    sellerUserId: o.getString("seller_user_id") || "",
    customerName: o.getString("customer_name_snapshot"),
    customerPhone: o.getString("customer_phone_snapshot") || "",
    customerEmail: o.getString("customer_email_snapshot") || "",
    subtotalCents: o.getInt("subtotal_cents"),
    discountCents: o.getInt("discount_cents"),
    deliveryCostCents: o.getInt("delivery_cost_cents"),
    totalCents: o.getInt("total_cents"),
    currency: o.getString("currency") || "MXN",
    orderStatus: o.getString("order_status"),
    paymentStatus: o.getString("payment_status"),
    deliveryMethod: o.getString("delivery_method"),
    deliveryDate: o.getString("delivery_date") || "",
    productionDate: o.getString("production_date") || "",
    expiresAt: o.getString("expires_at") || "",
    notificationChannel: o.getString("notification_channel") || "",
    customerNotes: o.getString("customer_notes") || "",
    internalNotes: o.getString("internal_notes") || "",
    cancelReason: o.getString("cancel_reason") || "",
    itemsCount: itemsCount || 0,
    allowedNextStatuses: ORDER_TRANSITIONS[o.getString("order_status")] || [],
    created: o.getString("created"),
    updated: o.getString("updated"),
  }
}

module.exports = {
  ORDER_TRANSITIONS,
  VALID_AVAILABILITY,
  VALID_CATALOG_STATUS,
  VALID_PAYMENT_STATUS,
  VALID_ROLES,
  normalizeRole,
  getActorInfo,
  requireRole,
  writeAudit,
  resolvePublicImageUrl,
  slugify,
  getMexicoDateKey,
  toMexicoDateStr,
  serializeOrderSummary,
}
