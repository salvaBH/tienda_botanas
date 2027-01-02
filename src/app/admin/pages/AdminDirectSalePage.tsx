import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Store,
  Trash2,
  UserCheck,
  UserPlus,
} from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'
import {
  adminApi,
  AdminApiError,
  formatMxn,
  type AdminCustomer,
  type AdminOrderDetailResponse,
  type AdminOrderSummary,
} from '../adminApi'
import { fetchRemoteCatalog, generateIdempotencyKey } from '../../services/apiClient'
import { normalizeMexicanPhone, validateOptionalEmail } from '../../utils/format'
import type { Category, Product, ProductVariant } from '../../types/store'

interface DraftLine {
  product: Product
  variant: ProductVariant
  quantity: number
}

type CreatedDirectOrder = AdminOrderSummary & {
  privacyConsentGiven?: boolean
  editToken?: string
  emailNotificationStatus?: 'sent' | 'skipped' | 'failed'
  items: AdminOrderDetailResponse['items']
}

export function AdminDirectSalePage() {
  const { token, user } = useAdminAuth()

  // Catálogo vigente Dic 2026
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [catalogLoading, setCatalogLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [productQuery, setProductQuery] = useState('')

  // Buscador de comprador recurrente
  const [customerSearch, setCustomerSearch] = useState('')
  const [customerResults, setCustomerResults] = useState<AdminCustomer[]>([])
  const [searchingCustomers, setSearchingCustomers] = useState(false)
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null)

  // Datos del comprador y del pedido
  const [onBehalfOfCustomer, setOnBehalfOfCustomer] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [privacyAccepted, setPrivacyAccepted] = useState(false)
  const [marketingConsent, setMarketingConsent] = useState(false)
  const [productionDate, setProductionDate] = useState('')
  const [deliveryDate, setDeliveryDate] = useState('')
  const [customerNotes, setCustomerNotes] = useState('')
  const [internalNotes, setInternalNotes] = useState('')

  // Partidas seleccionadas
  const [lines, setLines] = useState<DraftLine[]>([])
  const [idempotencyKey, setIdempotencyKey] = useState(() => generateIdempotencyKey())

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [createdOrder, setCreatedOrder] = useState<CreatedDirectOrder | null>(null)
  const [copiedSummary, setCopiedSummary] = useState(false)

  useEffect(() => {
    let active = true
    setCatalogLoading(true)
    fetchRemoteCatalog()
      .then((res) => {
        if (!active || !res) return
        setCategories(res.categories)
        setProducts(res.products)
      })
      .finally(() => {
        if (active) setCatalogLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const runCustomerSearch = useCallback(async () => {
    if (!token) return
    const q = customerSearch.trim()
    if (q.length < 2) {
      setCustomerResults([])
      return
    }
    setSearchingCustomers(true)
    try {
      const res = await adminApi.getCustomers(token, q)
      setCustomerResults(res.customers.slice(0, 8))
    } catch {
      setCustomerResults([])
    } finally {
      setSearchingCustomers(false)
    }
  }, [token, customerSearch])

  useEffect(() => {
    const t = window.setTimeout(() => {
      void runCustomerSearch()
    }, 250)
    return () => window.clearTimeout(t)
  }, [runCustomerSearch])

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase()
    return products.filter((p) => {
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q) || v.label.toLowerCase().includes(q))
      )
    })
  }, [products, selectedCategory, productQuery])

  const selectRecurringCustomer = (c: AdminCustomer) => {
    setSelectedCustomerId(c.id)
    setCustomerName(c.fullName)
    setCustomerPhone(c.phoneFormatted || c.phoneNormalized || '')
    setCustomerEmail(c.email || '')
    setCustomerResults([])
    setCustomerSearch('')
  }

  const clearSelectedCustomer = () => {
    setSelectedCustomerId(null)
    setCustomerName('')
    setCustomerPhone('')
    setCustomerEmail('')
  }

  const addVariant = (product: Product, variant: ProductVariant) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.variant.sku === variant.sku)
      if (existing) {
        return prev.map((l) =>
          l.variant.sku === variant.sku
            ? { ...l, quantity: Math.min(99, l.quantity + 1) }
            : l
        )
      }
      return [...prev, { product, variant, quantity: 1 }]
    })
    setIdempotencyKey(generateIdempotencyKey())
  }

  const updateLineQty = (sku: string, delta: number) => {
    setLines((prev) =>
      prev.map((l) =>
        l.variant.sku === sku
          ? { ...l, quantity: Math.max(1, Math.min(99, l.quantity + delta)) }
          : l
      )
    )
    setIdempotencyKey(generateIdempotencyKey())
  }

  const removeLine = (sku: string) => {
    setLines((prev) => prev.filter((l) => l.variant.sku !== sku))
    setIdempotencyKey(generateIdempotencyKey())
  }

  const totalCents = useMemo(
    () => lines.reduce((acc, l) => acc + l.variant.priceCents * l.quantity, 0),
    [lines]
  )

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!token || submitting) return
    setError(null)

    if (!onBehalfOfCustomer) {
      setError("Debes marcar el indicador 'A nombre del Comprador' para registrar una Venta Directa.")
      return
    }

    const cleanName = customerName.trim()
    if (!cleanName) {
      setError('Ingresa el nombre completo del comprador.')
      return
    }

    const trimmedPhone = customerPhone.trim()
    const trimmedEmail = customerEmail.trim()
    let normalizedPhone = ''

    if (trimmedPhone) {
      const pRes = normalizeMexicanPhone(trimmedPhone)
      if (!pRes.valid) {
        setError(pRes.error || 'El número celular debe tener 10 dígitos de México.')
        return
      }
      normalizedPhone = pRes.normalized
    }

    const eRes = validateOptionalEmail(trimmedEmail)
    if (!eRes.valid) {
      setError(eRes.error || 'Verifica el formato del correo electrónico.')
      return
    }

    if (!trimmedPhone && !trimmedEmail) {
      setError('Registra al menos un medio de contacto del comprador: celular (10 dígitos) o correo electrónico.')
      return
    }

    if (lines.length === 0) {
      setError('Agrega al menos un producto del catálogo para registrar la Venta Directa.')
      return
    }

    setSubmitting(true)
    try {
      const res = await adminApi.createDirectOrder(token, {
        onBehalfOfCustomer: true,
        customerId: selectedCustomerId || undefined,
        customerName: cleanName,
        customerPhone: normalizedPhone || undefined,
        customerEmail: eRes.cleaned || undefined,
        customerNotes: customerNotes.trim() || undefined,
        internalNotes: internalNotes.trim() || undefined,
        productionDate: productionDate || undefined,
        deliveryDate: deliveryDate || undefined,
        privacyAccepted,
        marketingConsent,
        idempotencyKey,
        items: lines.map((l) => ({
          variantId: l.variant.id,
          sku: l.variant.sku,
          quantity: l.quantity,
        })),
      })
      setCreatedOrder(res.order)
    } catch (err) {
      if (err instanceof AdminApiError) {
        setError(err.message)
      } else {
        setError('No fue posible registrar la Venta Directa.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setCreatedOrder(null)
    setCopiedSummary(false)
    setError(null)
    setOnBehalfOfCustomer(false)
    setSelectedCustomerId(null)
    setCustomerName('')
    setCustomerPhone('')
    setCustomerEmail('')
    setPrivacyAccepted(false)
    setMarketingConsent(false)
    setProductionDate('')
    setDeliveryDate('')
    setCustomerNotes('')
    setInternalNotes('')
    setLines([])
    setIdempotencyKey(generateIdempotencyKey())
  }

  if (createdOrder) {
    const manageUrl =
      createdOrder.editToken && typeof window !== 'undefined'
        ? `${window.location.origin}/mi-pedido?token=${encodeURIComponent(createdOrder.editToken)}`
        : ''

    const itemsLines = createdOrder.items
      .map(
        (it) =>
          `• ${it.quantity} × ${it.productName} (${it.presentation}) — ${formatMxn(it.lineTotalCents)}`
      )
      .join('\n')

    const summaryText = [
      `Hola ${createdOrder.customerName}, confirmamos tu pedido en *Mexicanitos de Autor* 🎉`,
      `Folio: *${createdOrder.orderNumber}*`,
      `Estatus: *${createdOrder.orderStatus}*`,
      '',
      'Detalle:',
      itemsLines,
      '',
      `Total: *${formatMxn(createdOrder.totalCents)}*`,
      ...(manageUrl ? ['', `Consulta o ajusta tu pedido antes de producción: ${manageUrl}`] : []),
    ].join('\n')

    const phoneDigits = (createdOrder.customerPhone || '').replace(/\D/g, '')
    const whatsappDigits =
      phoneDigits.length === 10
        ? `52${phoneDigits}`
        : phoneDigits.length >= 11
          ? phoneDigits
          : ''
    const buyerWhatsappHref = whatsappDigits
      ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(summaryText)}`
      : null

    const handleCopySummary = async () => {
      try {
        await navigator.clipboard.writeText(summaryText)
        setCopiedSummary(true)
        window.setTimeout(() => setCopiedSummary(false), 2500)
      } catch {
        setCopiedSummary(false)
      }
    }

    const emailStatus = createdOrder.emailNotificationStatus

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div
          id="ds-success-card"
          className="rounded-2xl border border-emerald-500/40 bg-[#1A1A1A] p-6 sm:p-8 space-y-5 shadow-2xl"
        >
          <div className="flex items-start gap-3 border-b border-[#C6A66B]/20 pb-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-500/15 text-emerald-300">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-emerald-300">
                Venta Directa registrada
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl text-[#F5EFE3]">
                Folio {createdOrder.orderNumber}
              </h1>
              <p className="mt-1 text-xs text-[#A3A3A3]">
                A nombre de <strong className="text-[#F5EFE3]">{createdOrder.customerName}</strong> ·
                Registrado por <strong className="text-[#C6A66B]">{createdOrder.sellerName}</strong>
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-xl border border-[#C6A66B]/20 bg-[#101010] p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-[#A3A3A3]">Estatus del pedido</p>
              <p className="mt-1 font-semibold text-sky-300">{createdOrder.orderStatus}</p>
            </div>
            <div className="rounded-xl border border-[#C6A66B]/20 bg-[#101010] p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-[#A3A3A3]">Importe total</p>
              <p className="mt-1 font-semibold text-[#C6A66B]">{formatMxn(createdOrder.totalCents)}</p>
            </div>
            <div className="rounded-xl border border-[#C6A66B]/20 bg-[#101010] p-3.5">
              <p className="text-[10px] uppercase tracking-wider text-[#A3A3A3]">Consentimiento ARCO</p>
              <p className="mt-1 font-semibold text-[#F5EFE3]">
                {createdOrder.privacyConsentGiven ? 'Otorgado' : 'Pendiente (continúa flujo)'}
              </p>
            </div>
          </div>

          {createdOrder.customerEmail && (
            <div
              id="ds-email-status"
              className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs ${
                emailStatus === 'sent'
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                  : emailStatus === 'failed'
                    ? 'border-rose-500/35 bg-rose-500/10 text-rose-200'
                    : 'border-amber-500/35 bg-amber-500/10 text-amber-200'
              }`}
            >
              <Mail className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                {emailStatus === 'sent' ? (
                  <p>
                    Correo de confirmación enviado a{' '}
                    <strong>{createdOrder.customerEmail}</strong>.
                  </p>
                ) : emailStatus === 'failed' ? (
                  <p>
                    El pedido se guardó correctamente, pero falló el envío por correo a{' '}
                    <strong>{createdOrder.customerEmail}</strong>. Revisa SMTP en PocketBase o
                    comparte el resumen por WhatsApp.
                  </p>
                ) : (
                  <p>
                    El pedido se guardó correctamente. El correo automático a{' '}
                    <strong>{createdOrder.customerEmail}</strong> quedó omitido porque SMTP no está
                    habilitado aún en PocketBase (<em>Settings → Mail settings</em>).
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-[#C6A66B]/20 bg-[#101010]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#C6A66B]/20 text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                <tr>
                  <th className="px-4 py-2.5">Producto</th>
                  <th className="px-4 py-2.5 text-center">Cant.</th>
                  <th className="px-4 py-2.5 text-right">Importe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {createdOrder.items.map((it) => (
                  <tr key={it.id}>
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-[#F5EFE3]">{it.productName}</p>
                      <p className="text-[11px] text-[#C6A66B]">{it.presentation}</p>
                    </td>
                    <td className="px-4 py-2.5 text-center text-[#F5EFE3]">{it.quantity}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-[#F5EFE3]">
                      {formatMxn(it.lineTotalCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#C6A66B]/20 bg-[#101010] p-3.5">
            {buyerWhatsappHref && (
              <a
                id="ds-whatsapp-buyer-link"
                href={buyerWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                Enviar confirmación por WhatsApp al comprador
              </a>
            )}
            <button
              id="ds-copy-summary-btn"
              type="button"
              onClick={() => void handleCopySummary()}
              className="inline-flex items-center gap-2 rounded-lg border border-[#C6A66B]/35 bg-[#1A1A1A] px-3.5 py-2 text-xs font-medium text-[#DFC592] transition hover:bg-[#C6A66B]/10"
            >
              {copiedSummary ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  Resumen copiado
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copiar resumen
                </>
              )}
            </button>
            {!buyerWhatsappHref && (
              <span className="text-[11px] text-[#A3A3A3]">
                Sin #celular capturado; puedes copiar el resumen para enviarlo manualmente.
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Link
              to={`/admin/pedidos?folio=${encodeURIComponent(createdOrder.orderNumber)}`}
              className="inline-flex items-center gap-2 rounded-lg border border-[#C6A66B]/35 px-4 py-2.5 text-xs font-medium text-[#DFC592] hover:bg-[#C6A66B]/10"
            >
              <ShoppingBag className="h-4 w-4" />
              Ver pedido en Gestión de Pedidos
            </Link>
            <button
              id="ds-new-order-btn"
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C6A66B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#101010] hover:bg-[#DFC592]"
            >
              <Plus className="h-4 w-4" />
              Registrar otra Venta Directa
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-[#C6A66B]/20 pb-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
            Captura autenticada · PI-MXT-003
          </p>
          <h1 className="mt-1 flex items-center gap-2.5 font-display text-3xl text-[#F5EFE3]">
            <Store className="h-7 w-7 text-[#C6A66B]" />
            Venta Directa
          </h1>
          <p className="mt-1 text-xs text-[#A3A3A3]">
            Registra pedidos recibidos por WhatsApp o de forma presencial a nombre del comprador. Quedan automáticamente en estatus{' '}
            <strong className="text-sky-300">Confirmado</strong> para contabilizarse en producción.
          </p>
        </div>
        <div className="rounded-lg border border-[#C6A66B]/25 bg-[#1A1A1A] px-3.5 py-2 text-xs text-[#A3A3A3]">
          Vendedor en sesión:{' '}
          <strong className="text-[#F5EFE3]">{user?.fullName}</strong>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="grid gap-6 lg:grid-cols-12">
        {/* Columna izquierda: Datos del Comprador + Catálogo */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Indicador obligatorio + Comprador recurrente o nuevo */}
          <section className="rounded-2xl border border-[#C6A66B]/25 bg-[#1A1A1A] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl text-[#F5EFE3]">1. Datos del Comprador</h2>
              {selectedCustomerId && (
                <button
                  type="button"
                  onClick={clearSelectedCustomer}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C6A66B]/30 px-2.5 py-1 text-[11px] text-[#DFC592] hover:bg-[#C6A66B]/10"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Cambiar a comprador nuevo
                </button>
              )}
            </div>

            {/* Indicador obligatorio "A nombre del Comprador" */}
            <label className="flex items-start gap-3 rounded-xl border border-[#C6A66B]/45 bg-[#C6A66B]/10 p-3.5 text-xs text-[#F5EFE3] cursor-pointer">
              <input
                id="ds-on-behalf-checkbox"
                type="checkbox"
                checked={onBehalfOfCustomer}
                onChange={(e) => setOnBehalfOfCustomer(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[#C6A66B]"
              />
              <span>
                <strong className="text-[#DFC592]">
                  Tipo de pedido: A nombre del Comprador *
                </strong>
                <span className="block text-[11px] text-[#D6CFC2] mt-0.5">
                  Confirmo que este pedido fue solicitado por el comprador (WhatsApp / presencial) y se registrará en estatus Confirmado.
                </span>
              </span>
            </label>

            {/* Buscador de comprador recurrente */}
            <div className="relative">
              <label
                htmlFor="ds-customer-search"
                className="block text-[11px] uppercase tracking-wider text-[#A3A3A3] mb-1"
              >
                Buscar comprador recurrente (opcional)
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#A3A3A3]" />
                <input
                  id="ds-customer-search"
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Escribe nombre, celular o correo de un cliente previo..."
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] py-2 pl-9 pr-3 text-xs text-[#F5EFE3] placeholder:text-[#666]"
                />
              </div>
              {searchingCustomers && (
                <p className="mt-1 text-[11px] text-[#A3A3A3]">Buscando clientes...</p>
              )}
              {customerResults.length > 0 && (
                <ul className="mt-2 divide-y divide-white/5 rounded-xl border border-[#C6A66B]/30 bg-[#121212] overflow-hidden">
                  {customerResults.map((c) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => selectRecurringCustomer(c)}
                        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs hover:bg-[#C6A66B]/15"
                      >
                        <div>
                          <p className="font-medium text-[#F5EFE3]">{c.fullName}</p>
                          <p className="text-[11px] text-[#A3A3A3]">
                            {[c.phoneFormatted || c.phoneNormalized, c.email].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#C6A66B]/15 px-2 py-0.5 text-[10px] text-[#DFC592]">
                          <UserCheck className="h-3 w-3" />
                          {c.ordersCount} pedidos
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {selectedCustomerId && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
                Comprador recurrente seleccionado. Puedes verificar o completar su contacto abajo.
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="ds-customer-name" className="block text-[11px] text-[#D6CFC2] mb-1">
                  Nombre completo del comprador *
                </label>
                <input
                  id="ds-customer-name"
                  type="text"
                  maxLength={120}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ej. Patricia Hernández"
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>
              <div>
                <label htmlFor="ds-customer-phone" className="block text-[11px] text-[#D6CFC2] mb-1">
                  Celular (10 dígitos) — o correo
                </label>
                <input
                  id="ds-customer-phone"
                  type="tel"
                  maxLength={20}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="55 1234 5678"
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>
              <div>
                <label htmlFor="ds-customer-email" className="block text-[11px] text-[#D6CFC2] mb-1">
                  Correo electrónico — o celular
                </label>
                <input
                  id="ds-customer-email"
                  type="email"
                  maxLength={160}
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="cliente@correo.com"
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>
              <div>
                <label htmlFor="ds-production-date" className="block text-[11px] text-[#A3A3A3] mb-1">
                  Fecha de producción (opcional)
                </label>
                <input
                  id="ds-production-date"
                  type="date"
                  value={productionDate}
                  onChange={(e) => setProductionDate(e.target.value)}
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>
              <div>
                <label htmlFor="ds-delivery-date" className="block text-[11px] text-[#A3A3A3] mb-1">
                  Fecha de entrega (opcional)
                </label>
                <input
                  id="ds-delivery-date"
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-white/10 pt-3 text-xs">
              <label className="flex items-start gap-2.5 text-[#D6CFC2] cursor-pointer">
                <input
                  id="ds-privacy-consent"
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-[#C6A66B]"
                />
                <span>
                  El comprador confirmó su consentimiento al Aviso de privacidad{' '}
                  <span className="text-[#A3A3A3]">
                    (opcional en Venta Directa; si no se marca, el pedido igualmente avanza a Confirmado y queda auditado)
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-2.5 text-[#A3A3A3] cursor-pointer">
                <input
                  id="ds-marketing-consent"
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-[#C6A66B]"
                />
                <span>Autoriza recibir promociones de Mexicanitos (opcional)</span>
              </label>
            </div>
          </section>

          {/* 2. Selector de productos vigentes Dic 2026 */}
          <section className="rounded-2xl border border-[#C6A66B]/25 bg-[#1A1A1A] p-5 space-y-4">
            <h2 className="font-display text-xl text-[#F5EFE3]">
              2. Seleccionar productos (Catálogo vigente)
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#A3A3A3]" />
                <input
                  id="ds-product-search"
                  type="text"
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  placeholder="Buscar producto o SKU..."
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] py-2 pl-9 pr-3 text-xs text-[#F5EFE3]"
                />
              </div>
              <select
                aria-label="Filtrar por familia"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
              >
                <option value="all">Todas las familias (5 oficiales)</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {catalogLoading ? (
              <p className="py-8 text-center text-xs text-[#A3A3A3]">Cargando catálogo vigente...</p>
            ) : (
              <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-white/10 bg-[#121212] p-3.5 space-y-2"
                  >
                    <p className="text-xs font-semibold text-[#F5EFE3]">{p.name}</p>
                    <div className="flex flex-wrap gap-2">
                      {p.variants
                        .filter((v) => v.isActive && v.availabilityStatus === 'available')
                        .map((v) => (
                          <button
                            key={v.sku}
                            type="button"
                            data-ds-add-sku={v.sku}
                            onClick={() => addVariant(p, v)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/30 bg-[#1A1A1A] px-2.5 py-1.5 text-[11px] text-[#F5EFE3] hover:border-[#C6A66B] hover:bg-[#C6A66B]/15"
                          >
                            <Plus className="h-3 w-3 text-[#C6A66B]" />
                            <span>{v.label}</span>
                            <strong className="text-[#C6A66B]">{formatMxn(v.priceCents)}</strong>
                          </button>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Columna derecha: Resumen de Venta Directa */}
        <aside className="lg:col-span-5">
          <div className="sticky top-20 rounded-2xl border border-[#C6A66B]/35 bg-[#1A1A1A] p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-2xl text-[#F5EFE3]">Resumen Venta Directa</h2>

            {lines.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#C6A66B]/25 bg-[#101010] p-6 text-center text-xs text-[#A3A3A3]">
                Selecciona presentaciones del catálogo para armar el pedido del comprador.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {lines.map(({ product, variant, quantity }) => (
                  <div
                    key={variant.sku}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-[#101010] p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#F5EFE3] truncate">{product.name}</p>
                      <p className="text-[11px] text-[#C6A66B]">{variant.label}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="inline-flex items-center rounded border border-[#C6A66B]/25 bg-[#1A1A1A]">
                        <button
                          type="button"
                          aria-label={`Disminuir ${variant.sku}`}
                          onClick={() => updateLineQty(variant.sku, -1)}
                          className="px-1.5 py-1 text-[#F5EFE3] hover:text-[#C6A66B]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-6 text-center font-semibold">{quantity}</span>
                        <button
                          type="button"
                          aria-label={`Aumentar ${variant.sku}`}
                          onClick={() => updateLineQty(variant.sku, 1)}
                          className="px-1.5 py-1 text-[#F5EFE3] hover:text-[#C6A66B]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="w-16 text-right font-semibold text-[#DFC592]">
                        {formatMxn(variant.priceCents * quantity)}
                      </span>
                      <button
                        type="button"
                        aria-label={`Quitar ${variant.sku}`}
                        onClick={() => removeLine(variant.sku)}
                        className="p-1 text-[#A3A3A3] hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-3 border-t border-[#C6A66B]/15 pt-3 text-xs">
              <div>
                <label htmlFor="ds-customer-notes" className="block text-[11px] text-[#A3A3A3] mb-1">
                  Comentarios del comprador (opcional)
                </label>
                <textarea
                  id="ds-customer-notes"
                  rows={2}
                  maxLength={500}
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  placeholder="Ej. Entregar por WhatsApp el jueves..."
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>
              <div>
                <label htmlFor="ds-internal-notes" className="block text-[11px] text-[#A3A3A3] mb-1">
                  Notas internas privadas (opcional)
                </label>
                <textarea
                  id="ds-internal-notes"
                  rows={2}
                  maxLength={500}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="Ej. Pedido recibido por WhatsApp directo..."
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>
            </div>

            <div className="flex items-baseline justify-between border-y border-[#C6A66B]/15 py-3">
              <span className="text-sm font-medium text-[#F5EFE3]">Total del pedido</span>
              <span className="text-2xl font-semibold text-[#C6A66B]">
                {formatMxn(totalCents)}
              </span>
            </div>

            <button
              id="ds-submit-btn"
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#C6A66B] px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#101010] hover:bg-[#DFC592] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Registrando Venta Directa...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Registrar Venta Directa (Confirmado)
                </>
              )}
            </button>
          </div>
        </aside>
      </form>
    </div>
  )
}
