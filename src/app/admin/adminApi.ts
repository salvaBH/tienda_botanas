import { API_BASE, resolveAssetUrl } from '../services/apiClient'
import type { StoreSettings } from '../types/store'

export type AdminRole = 'admin' | 'operator' | 'seller'

export const ROLE_LABELS: Record<AdminRole, string> = {
  admin: 'Administrador',
  operator: 'Operador',
  seller: 'Vendedor',
}

export interface AdminUser {
  id: string
  email: string
  fullName: string
  role: AdminRole
  isSuperuser?: boolean
}

export interface AdminOrderSummary {
  id: string
  orderNumber: string
  customerId: string
  captureMode: 'cliente' | 'vendedor'
  orderOrigin?: 'storefront' | 'direct_sale'
  onBehalfOfCustomer?: boolean
  sellerName: string
  sellerUserId?: string
  customerName: string
  customerPhone: string
  customerEmail: string
  subtotalCents: number
  discountCents: number
  deliveryCostCents: number
  totalCents: number
  currency: string
  orderStatus: string
  paymentStatus: string
  deliveryMethod: string
  deliveryDate?: string
  productionDate?: string
  expiresAt?: string
  notificationChannel?: string
  customerNotes: string
  internalNotes: string
  cancelReason: string
  itemsCount: number
  allowedNextStatuses: string[]
  created: string
  updated: string
}

export interface AdminOrderDetailResponse {
  order: AdminOrderSummary
  items: Array<{
    id: string
    productId: string
    variantId: string
    productName: string
    presentation: string
    sku: string
    unitPriceCents: number
    quantity: number
    lineTotalCents: number
  }>
  history: Array<{
    id: string
    previousStatus: string
    newStatus: string
    changedBy: string
    notes: string
    created: string
  }>
  payments: Array<{
    id: string
    amountCents: number
    paymentMethod: string
    reference: string
    recordedBy: string
    created: string
  }>
}

export interface DashboardResponse {
  metrics: {
    ordersToday: number
    ordersPending: number
    ordersConfirmed: number
    ordersDelivered: number
    ordersCancelled: number
    totalOrders: number
    totalCustomers: number
    recurringCustomers: number
    registeredAmountCents: number
    deliveredAmountCents: number
    recordedPaymentsCents: number
    averageTicketCents: number
    outOfStockVariantsCount: number
    lowStockVariantsCount: number
  }
  topProducts: Array<{
    productName: string
    units: number
    revenueCents: number
    ordersCount: number
  }>
  recentOrders: AdminOrderSummary[]
}

export interface AdminCategory {
  id: string
  codeId: string
  name: string
  slug: string
  shortTagline: string
  description: string
  imageUrl: string
  displayOrder: number
  isActive: boolean
  isFeatured: boolean
}

export interface AdminVariant {
  id?: string
  codeId?: string
  productId?: string
  sku: string
  presentation: string
  label: string
  netContent: number
  unit: string
  priceCents: number
  stockQuantity: number
  minimumStock: number
  availabilityStatus:
    | 'available'
    | 'out_of_stock'
    | 'temporarily_unavailable'
    | 'no_vigente'
    | 'futura'
  isActive: boolean
}

export interface AdminProductImage {
  id: string
  url: string
  isUploadedFile: boolean
  altText: string
  displayOrder: number
  isPrimary: boolean
}

export interface AdminProduct {
  id: string
  codeId: string
  categoryId: string
  name: string
  slug: string
  shortDescription: string
  description: string
  ingredients: string
  allergens: string
  nutritionalInformation: string
  badge: string
  isFeatured: boolean
  isNew: boolean
  popularityRank: number
  hasOfficialPhoto: boolean
  isActive: boolean
  isArchived: boolean
  catalogStatus: 'vigente' | 'no_vigente' | 'futura'
  images: AdminProductImage[]
  variants: AdminVariant[]
}

export interface AdminCustomer {
  id: string
  fullName: string
  phoneNormalized: string
  phoneFormatted: string
  email: string
  marketingConsent: boolean
  ordersCount: number
  deliveredOrdersCount: number
  deliveredAmountCents: number
  adminNotes: string
  arcoStatus: 'active' | 'rectified' | 'anonymized'
  arcoNotes: string
  firstOrderAt: string
  lastOrderAt: string
}

export interface ReportsResponse {
  summary: {
    totalOrders: number
    effectiveOrdersCount: number
    effectiveTotalCents: number
    deliveredTotalCents: number
    cancelledOrdersCount: number
    cancelledTotalCents: number
    recordedPaymentsCents: number
    pendingCollectionCents: number
    averageTicketCents: number
    totalCustomers: number
    recurringCustomers: number
  }
  byDate: Array<{
    date: string
    ordersCount: number
    effectiveAmountCents: number
    cancelledCount: number
  }>
  byStatus: Array<{ status: string; count: number; totalCents: number }>
  byProduct: Array<{
    productName: string
    categoryName: string
    units: number
    revenueCents: number
  }>
  byCategory: Array<{ categoryName: string; units: number; revenueCents: number }>
  paymentsByMethod: Array<{ method: string; count: number; totalCents: number }>
  inventorySummary: {
    totalActiveVariants: number
    availableVariants: number
    outOfStockVariants: Array<{
      sku: string
      productName: string
      label: string
      availabilityStatus: string
    }>
  }
}

export interface AdminTeamUser {
  id: string
  email: string
  fullName: string
  role: AdminRole
  isActive: boolean
  created: string
}

export interface AuditLogEntry {
  id: string
  actor: string
  entityType: string
  entityId: string
  action: string
  changeSummary: string
  created: string
}

export type ProductionOrderType = 'EV' | 'PT'
export type ProductionOrderStatus = 'generada' | 'en_proceso' | 'completada' | 'cancelada'

export interface ProductionOrderSummary {
  id: string
  code: string
  orderType: ProductionOrderType
  productionDate: string
  triggerMode: 'auto_16h' | 'manual'
  status: ProductionOrderStatus
  sourceOrdersCount: number
  sourceOrderNumbers: string[]
  totalContainers: number
  totalGrams: number
  notes: string
  createdBy: string
  allowedNextStatuses: ProductionOrderStatus[]
  created: string
  updated: string
}

export interface ProductionOrderItem {
  id: string
  productionOrderId: string
  familyId: string
  familyName: string
  familyOrder: number
  productId: string
  productName: string
  variantId: string
  sku: string
  presentation: string
  containerType: string
  netContent: number
  unit: string
  quantity: number
  totalGrams: number
}

export interface ProductionFamilyGroup {
  familyId: string
  familyName: string
  familyOrder: number
  totalContainers: number
  totalGrams: number
  items: ProductionOrderItem[]
}

export interface ProductionProductTotal {
  familyName: string
  familyOrder: number
  productId: string
  productName: string
  totalUnits: number
  totalGrams: number
  presentationsCount: number
}

export interface ProductionOrderDetailResponse {
  order: ProductionOrderSummary
  items: ProductionOrderItem[]
  families: ProductionFamilyGroup[]
  containerSummary: Array<{ containerType: string; quantity: number }>
  productTotals?: ProductionProductTotal[]
}

export class AdminApiError extends Error {
  status: number
  code: string
  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function formatMxn(cents: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
  }).format((cents || 0) / 100)
}

export function formatDateMx(iso: string | undefined): string {
  if (!iso) return '—'
  const normalized = iso.includes('T') ? iso : iso.replace(' ', 'T')
  const d = new Date(normalized)
  if (Number.isNaN(d.getTime())) return iso.slice(0, 16)
  return new Intl.DateTimeFormat('es-MX', {
    timeZone: 'America/Mexico_City',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d)
}

export const ORDER_STATUS_BADGE: Record<string, string> = {
  'Pendiente de confirmación': 'border-amber-400/40 bg-amber-500/15 text-amber-200',
  'Pago anticipado': 'border-teal-400/40 bg-teal-500/15 text-teal-200',
  Confirmado: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
  'Orden Producción PT': 'border-violet-400/40 bg-violet-500/15 text-violet-200',
  Empacado: 'border-fuchsia-400/40 bg-fuchsia-500/15 text-fuchsia-200',
  'En preparación': 'border-indigo-400/40 bg-indigo-500/15 text-indigo-200',
  'Listo para entrega': 'border-purple-400/40 bg-purple-500/15 text-purple-200',
  'En entrega': 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
  Entregado: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
  Cobrado: 'border-green-400/50 bg-green-500/20 text-green-200',
  Caducado: 'border-neutral-500/40 bg-neutral-700/40 text-neutral-300',
  Cancelado: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
}

export const PAYMENT_STATUS_BADGE: Record<string, string> = {
  Pendiente: 'border-neutral-500/40 bg-neutral-700/40 text-neutral-200',
  Parcial: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
  Pagado: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
  Reembolsado: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
}

export const ALL_ORDER_STATUSES = [
  'Pendiente de confirmación',
  'Pago anticipado',
  'Confirmado',
  'Orden Producción PT',
  'Empacado',
  'En preparación',
  'Listo para entrega',
  'En entrega',
  'Entregado',
  'Cobrado',
  'Caducado',
  'Cancelado',
]

export const ALL_PAYMENT_STATUSES = ['Pendiente', 'Parcial', 'Pagado', 'Reembolsado']

async function adminRequest<T>(
  path: string,
  token: string | null,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  }
  if (!(options.body instanceof FormData) && options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new AdminApiError(
      res.status,
      data?.code || 'API_ERROR',
      data?.message || `Error HTTP ${res.status} en el servidor.`
    )
  }
  return data as T
}

export const adminApi = {
  login(email: string, password: string) {
    return adminRequest<{ token: string; user: AdminUser }>(
      '/api/mexicanitos/admin/login',
      null,
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    )
  },

  me(token: string) {
    return adminRequest<{ user: AdminUser }>('/api/mexicanitos/admin/me', token)
  },

  getDashboard(token: string, params: { from?: string; to?: string; status?: string }) {
    const qs = new URLSearchParams()
    if (params.from) qs.set('from', params.from)
    if (params.to) qs.set('to', params.to)
    if (params.status && params.status !== 'all') qs.set('status', params.status)
    return adminRequest<DashboardResponse>(
      `/api/mexicanitos/admin/dashboard?${qs.toString()}`,
      token
    )
  },

  getOrders(
    token: string,
    params: {
      q?: string
      status?: string
      paymentStatus?: string
      from?: string
      to?: string
      includeExpired?: boolean
    }
  ) {
    const qs = new URLSearchParams()
    if (params.q) qs.set('q', params.q)
    if (params.status && params.status !== 'all') qs.set('status', params.status)
    if (params.paymentStatus && params.paymentStatus !== 'all')
      qs.set('paymentStatus', params.paymentStatus)
    if (params.from) qs.set('from', params.from)
    if (params.to) qs.set('to', params.to)
    if (params.includeExpired) qs.set('includeExpired', 'true')
    return adminRequest<{ orders: AdminOrderSummary[] }>(
      `/api/mexicanitos/admin/orders?${qs.toString()}`,
      token
    )
  },

  getOrderDetail(token: string, id: string) {
    return adminRequest<AdminOrderDetailResponse>(`/api/mexicanitos/admin/orders/${id}`, token)
  },

  changeOrderStatus(token: string, id: string, newStatus: string, notes: string) {
    return adminRequest<{ order: AdminOrderSummary }>(
      `/api/mexicanitos/admin/orders/${id}/status`,
      token,
      {
        method: 'PATCH',
        body: JSON.stringify({ newStatus, notes }),
      }
    )
  },

  updateOrder(
    token: string,
    id: string,
    payload: {
      discountCents?: number
      deliveryCostCents?: number
      deliveryMethod?: string
      deliveryDate?: string
      productionDate?: string
      internalNotes?: string
      paymentStatus?: string
      itemAdjustments?: Array<{ itemId: string; quantity: number }>
    }
  ) {
    return adminRequest<{ order: AdminOrderSummary }>(
      `/api/mexicanitos/admin/orders/${id}`,
      token,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    )
  },

  expireOverdueOrders(token: string) {
    return adminRequest<{ expiredCount: number; expiredFolios: string[] }>(
      '/api/mexicanitos/admin/orders/expire-overdue',
      token,
      { method: 'POST' }
    )
  },

  createDirectOrder(
    token: string,
    payload: {
      onBehalfOfCustomer: boolean
      customerId?: string
      customerName: string
      customerPhone?: string
      customerEmail?: string
      customerNotes?: string
      internalNotes?: string
      deliveryMethod?: string
      deliveryDate?: string
      productionDate?: string
      privacyAccepted?: boolean
      marketingConsent?: boolean
      idempotencyKey?: string
      items: Array<{ variantId: string; sku: string; quantity: number }>
    }
  ) {
    return adminRequest<{
      deduplicated: boolean
      order: AdminOrderSummary & {
        privacyConsentGiven?: boolean
        editToken?: string
        emailNotificationStatus?: 'sent' | 'skipped' | 'failed'
        items: AdminOrderDetailResponse['items']
      }
    }>('/api/mexicanitos/admin/direct-orders', token, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  recordPayment(
    token: string,
    id: string,
    payload: { amountCents: number; paymentMethod: string; reference?: string }
  ) {
    return adminRequest<{ paymentStatus: string }>(
      `/api/mexicanitos/admin/orders/${id}/payments`,
      token,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    )
  },

  async downloadOrdersCsv(
    token: string,
    params: { status?: string; from?: string; to?: string; includeExpired?: boolean }
  ) {
    const qs = new URLSearchParams()
    if (params.status && params.status !== 'all') qs.set('status', params.status)
    if (params.from) qs.set('from', params.from)
    if (params.to) qs.set('to', params.to)
    if (params.includeExpired) qs.set('includeExpired', 'true')
    const res = await fetch(`${API_BASE}/api/mexicanitos/admin/export/orders.csv?${qs.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new AdminApiError(
        res.status,
        data?.code || 'EXPORT_ERROR',
        data?.message || 'No tienes permisos para exportar CSV.'
      )
    }
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mexicanitos-pedidos-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  },

  async getCatalog(token: string) {
    const data = await adminRequest<{ categories: AdminCategory[]; products: AdminProduct[] }>(
      '/api/mexicanitos/admin/catalog',
      token
    )
    return {
      categories: data.categories.map((c) => ({
        ...c,
        imageUrl: resolveAssetUrl(c.imageUrl),
      })),
      products: data.products.map((p) => ({
        ...p,
        images: p.images.map((im) => ({ ...im, url: resolveAssetUrl(im.url) })),
      })),
    }
  },

  createCategory(token: string, payload: Partial<AdminCategory>) {
    return adminRequest<{ id: string; slug: string }>('/api/mexicanitos/admin/categories', token, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  updateCategory(token: string, id: string, payload: Partial<AdminCategory>) {
    return adminRequest<{ id: string }>(`/api/mexicanitos/admin/categories/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  },

  async uploadCategoryImage(token: string, id: string, file: File) {
    const fd = new FormData()
    fd.append('file', file)
    const data = await adminRequest<{ id: string; imageUrl: string }>(
      `/api/mexicanitos/admin/categories/${id}/image`,
      token,
      { method: 'POST', body: fd }
    )
    return { ...data, imageUrl: resolveAssetUrl(data.imageUrl) }
  },

  createProduct(token: string, payload: Partial<AdminProduct>) {
    return adminRequest<{ id: string; slug: string }>('/api/mexicanitos/admin/products', token, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  updateProduct(token: string, id: string, payload: Partial<AdminProduct>) {
    return adminRequest<{ id: string }>(`/api/mexicanitos/admin/products/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  },

  async uploadProductImage(
    token: string,
    productId: string,
    file: File,
    altText: string,
    isPrimary: boolean
  ) {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('altText', altText)
    fd.append('isPrimary', isPrimary ? 'true' : 'false')
    const data = await adminRequest<{ image: AdminProductImage }>(
      `/api/mexicanitos/admin/products/${productId}/images`,
      token,
      { method: 'POST', body: fd }
    )
    return {
      image: {
        ...data.image,
        url: resolveAssetUrl(data.image.url),
      },
    }
  },

  deleteProductImage(token: string, imageId: string) {
    return adminRequest<{ deleted: boolean }>(
      `/api/mexicanitos/admin/product-images/${imageId}`,
      token,
      { method: 'DELETE' }
    )
  },

  importProductsCsv(
    token: string,
    rows: Array<{ sku: string; priceMxn: number; availabilityStatus: string }>,
    dryRun: boolean
  ) {
    return adminRequest<{
      dryRun: boolean
      validCount?: number
      changedCount?: number
      updatedCount?: number
      errors: string[]
      preview: Array<{
        sku: string
        label: string
        oldPriceCents: number
        newPriceCents: number
        oldAvailability: string
        newAvailability: string
        changed: boolean
      }>
    }>('/api/mexicanitos/admin/products/import-csv', token, {
      method: 'POST',
      body: JSON.stringify({ rows, dryRun }),
    })
  },

  getCustomers(token: string, q?: string) {
    const qs = q ? `?q=${encodeURIComponent(q)}` : ''
    return adminRequest<{ customers: AdminCustomer[] }>(
      `/api/mexicanitos/admin/customers${qs}`,
      token
    )
  },

  getCustomerDetail(token: string, id: string) {
    return adminRequest<{
      customer: AdminCustomer
      orders: AdminOrderSummary[]
      consents: Array<{ id: string; version: string; type: string; given: boolean; created: string }>
    }>(`/api/mexicanitos/admin/customers/${id}`, token)
  },

  updateCustomer(
    token: string,
    id: string,
    payload: { adminNotes?: string; marketingConsent?: boolean }
  ) {
    return adminRequest<{ id: string }>(`/api/mexicanitos/admin/customers/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  },

  runCustomerArco(
    token: string,
    id: string,
    payload: {
      action: 'access' | 'rectify' | 'anonymize'
      notes?: string
      fullName?: string
      email?: string
      marketingConsent?: boolean
    }
  ) {
    return adminRequest<Record<string, unknown>>(
      `/api/mexicanitos/admin/customers/${id}/arco`,
      token,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    )
  },

  getReports(token: string, params: { from?: string; to?: string }) {
    const qs = new URLSearchParams()
    if (params.from) qs.set('from', params.from)
    if (params.to) qs.set('to', params.to)
    return adminRequest<ReportsResponse>(`/api/mexicanitos/admin/reports?${qs.toString()}`, token)
  },

  getSettings(token: string) {
    return adminRequest<{ settings: Partial<StoreSettings> | null }>(
      '/api/mexicanitos/admin/settings',
      token
    )
  },

  updateSettings(token: string, settings: Partial<StoreSettings>) {
    return adminRequest<{ settings: StoreSettings }>('/api/mexicanitos/admin/settings', token, {
      method: 'PATCH',
      body: JSON.stringify({ settings }),
    })
  },

  getUsers(token: string) {
    return adminRequest<{ users: AdminTeamUser[] }>('/api/mexicanitos/admin/users', token)
  },

  createUser(
    token: string,
    payload: { email: string; fullName: string; password: string; role: AdminRole }
  ) {
    return adminRequest<{ user: AdminTeamUser }>('/api/mexicanitos/admin/users', token, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  updateUser(
    token: string,
    id: string,
    payload: { fullName?: string; role?: AdminRole; isActive?: boolean; password?: string }
  ) {
    return adminRequest<{ id: string }>(`/api/mexicanitos/admin/users/${id}`, token, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    })
  },

  getAuditLogs(token: string) {
    return adminRequest<{ logs: AuditLogEntry[] }>('/api/mexicanitos/admin/audit-logs', token)
  },

  getProductionOrders(
    token: string,
    params: { type?: ProductionOrderType | 'ALL'; date?: string; status?: string } = {}
  ) {
    const qs = new URLSearchParams()
    if (params.type) qs.set('type', params.type)
    if (params.date) qs.set('date', params.date)
    if (params.status && params.status !== 'all') qs.set('status', params.status)
    return adminRequest<{ defaultTargetDate: string; orders: ProductionOrderSummary[] }>(
      `/api/mexicanitos/admin/production-orders?${qs.toString()}`,
      token
    )
  },

  getPendingProductionOrders(token: string, type: ProductionOrderType, date?: string) {
    const qs = new URLSearchParams()
    qs.set('type', type)
    if (date) qs.set('date', date)
    return adminRequest<{
      orderType: ProductionOrderType
      targetDate: string
      pendingCount: number
      pendingFolios: string[]
    }>(`/api/mexicanitos/admin/production-orders/pending?${qs.toString()}`, token)
  },

  getProductionOrderDetail(token: string, id: string) {
    return adminRequest<ProductionOrderDetailResponse>(
      `/api/mexicanitos/admin/production-orders/${id}`,
      token
    )
  },

  generateProductionOrder(
    token: string,
    payload: { orderType: ProductionOrderType; productionDate?: string; notes?: string }
  ) {
    return adminRequest<
      | ({ created: true } & ProductionOrderDetailResponse)
      | { created: false; reason: string; message: string }
    >('/api/mexicanitos/admin/production-orders/generate', token, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  updateProductionOrderStatus(token: string, id: string, newStatus: ProductionOrderStatus) {
    return adminRequest<{ order: ProductionOrderSummary }>(
      `/api/mexicanitos/admin/production-orders/${id}/status`,
      token,
      {
        method: 'PATCH',
        body: JSON.stringify({ newStatus }),
      }
    )
  },
}
