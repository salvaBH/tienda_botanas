import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Check,
  CreditCard,
  Download,
  Eye,
  MessageCircle,
  Printer,
  RefreshCw,
  Save,
  Search,
  X,
} from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'
import {
  adminApi,
  ALL_ORDER_STATUSES,
  ALL_PAYMENT_STATUSES,
  formatDateMx,
  formatMxn,
  ORDER_STATUS_BADGE,
  PAYMENT_STATUS_BADGE,
  type AdminOrderDetailResponse,
  type AdminOrderSummary,
} from '../adminApi'

export function AdminOrdersPage() {
  const { token, isAdmin, isOperatorOrAdmin } = useAdminAuth()
  const [searchParams] = useSearchParams()
  const [orders, setOrders] = useState<AdminOrderSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  // Filtros
  const [q, setQ] = useState(searchParams.get('folio') || '')
  const [statusFilter, setStatusFilter] = useState('all')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [includeExpired, setIncludeExpired] = useState(false)

  // Detalle seleccionado
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<AdminOrderDetailResponse | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  // Formularios dentro del modal
  const [statusNote, setStatusNote] = useState('')
  const [savingAction, setSavingAction] = useState(false)
  const [discountMxn, setDiscountMxn] = useState('0')
  const [deliveryMxn, setDeliveryMxn] = useState('0')
  const [deliveryMethod, setDeliveryMethod] = useState('')
  const [deliveryDate, setDeliveryDate] = useState('')
  const [productionDate, setProductionDate] = useState('')
  const [internalNotes, setInternalNotes] = useState('')
  const [itemQtyMap, setItemQtyMap] = useState<Record<string, number>>({})

  // Pago informativo
  const [payAmountMxn, setPayAmountMxn] = useState('')
  const [payMethod, setPayMethod] = useState('Transferencia')
  const [payRef, setPayRef] = useState('')

  const loadOrders = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const res = await adminApi.getOrders(token, {
        q: q.trim() || undefined,
        status: statusFilter,
        paymentStatus: paymentFilter,
        from: fromDate || undefined,
        to: toDate || undefined,
        includeExpired: includeExpired || undefined,
      })
      setOrders(res.orders)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar pedidos.')
    } finally {
      setLoading(false)
    }
  }, [token, q, statusFilter, paymentFilter, fromDate, toDate, includeExpired])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders])

  const openDetail = useCallback(
    async (id: string) => {
      if (!token) return
      setSelectedId(id)
      setDetailLoading(true)
      setError(null)
      setStatusNote('')
      try {
        const res = await adminApi.getOrderDetail(token, id)
        setDetail(res)
        setDiscountMxn((res.order.discountCents / 100).toFixed(2))
        setDeliveryMxn((res.order.deliveryCostCents / 100).toFixed(2))
        setDeliveryMethod(res.order.deliveryMethod)
        setDeliveryDate(res.order.deliveryDate || '')
        setProductionDate(res.order.productionDate || '')
        setInternalNotes(res.order.internalNotes)
        const map: Record<string, number> = {}
        res.items.forEach((it) => {
          map[it.id] = it.quantity
        })
        setItemQtyMap(map)
        setPayAmountMxn((res.order.totalCents / 100).toFixed(2))
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al abrir el pedido.')
      } finally {
        setDetailLoading(false)
      }
    },
    [token]
  )

  const handleTransition = async (nextStatus: string) => {
    if (!token || !detail) return
    if (nextStatus === 'Cancelado' && statusNote.trim().length < 4) {
      setError('Para cancelar un pedido debes escribir el motivo (mínimo 4 caracteres).')
      return
    }
    setSavingAction(true)
    setError(null)
    try {
      await adminApi.changeOrderStatus(token, detail.order.id, nextStatus, statusNote.trim())
      setFeedback(`Pedido ${detail.order.orderNumber} actualizado a "${nextStatus}".`)
      await Promise.all([openDetail(detail.order.id), loadOrders()])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar el estado.')
    } finally {
      setSavingAction(false)
    }
  }

  const handleSaveAdjustments = async () => {
    if (!token || !detail) return
    setSavingAction(true)
    setError(null)
    try {
      const itemAdjustments = Object.entries(itemQtyMap).map(([itemId, quantity]) => ({
        itemId,
        quantity,
      }))
      await adminApi.updateOrder(token, detail.order.id, {
        discountCents: Math.max(0, Math.round((Number(discountMxn) || 0) * 100)),
        deliveryCostCents: Math.max(0, Math.round((Number(deliveryMxn) || 0) * 100)),
        deliveryMethod,
        deliveryDate,
        productionDate,
        internalNotes,
        itemAdjustments,
      })
      setFeedback(`Ajustes guardados y auditados en ${detail.order.orderNumber}.`)
      await Promise.all([openDetail(detail.order.id), loadOrders()])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar ajustes.')
    } finally {
      setSavingAction(false)
    }
  }

  const handleRecordPayment = async () => {
    if (!token || !detail) return
    const cents = Math.round((Number(payAmountMxn) || 0) * 100)
    if (cents <= 0) {
      setError('Ingresa un importe de pago mayor a cero.')
      return
    }
    setSavingAction(true)
    setError(null)
    try {
      await adminApi.recordPayment(token, detail.order.id, {
        amountCents: cents,
        paymentMethod: payMethod,
        reference: payRef.trim(),
      })
      setPayRef('')
      setFeedback(`Pago informativo registrado en ${detail.order.orderNumber}.`)
      await Promise.all([openDetail(detail.order.id), loadOrders()])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al registrar pago.')
    } finally {
      setSavingAction(false)
    }
  }

  const handleExportCsv = async () => {
    if (!token) return
    setError(null)
    try {
      await adminApi.downloadOrdersCsv(token, {
        status: statusFilter,
        from: fromDate || undefined,
        to: toDate || undefined,
        includeExpired: includeExpired || undefined,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo exportar el CSV.')
    }
  }

  const buildWhatsappUrl = (order: AdminOrderSummary) => {
    const digits = (order.customerPhone || '').replace(/\D/g, '')
    if (!digits) return null
    const num = digits.length === 10 ? `52${digits}` : digits
    const msg = encodeURIComponent(
      `Hola ${order.customerName}, te escribimos de Mexicanitos de Autor respecto a tu pedido ${order.orderNumber} (${formatMxn(
        order.totalCents
      )}). Estado actual: ${order.orderStatus}.`
    )
    return `https://wa.me/${num}?text=${msg}`
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
            Ciclo de vida y seguimiento
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#F5EFE3]">Gestión de Pedidos</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={() => void handleExportCsv()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/35 bg-[#C6A66B]/10 px-3.5 py-2 text-xs font-medium text-[#DFC592] hover:bg-[#C6A66B]/20"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar CSV
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadOrders()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/25 bg-[#1A1A1A] px-3 py-2 text-xs text-[#F5EFE3] hover:bg-white/5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>
      </div>

      {feedback && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Cerrar aviso">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Filtros */}
      <div className="space-y-3 rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#A3A3A3]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por folio, cliente, celular o correo..."
              className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] py-2 pl-9 pr-3 text-xs text-[#F5EFE3] placeholder:text-[#666]"
            />
          </div>
          <select
            aria-label="Estado del pedido"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
          >
            <option value="all">Todos los estados (activos)</option>
            {ALL_ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            aria-label="Estado del pago"
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
          >
            <option value="all">Todos los pagos</option>
            {ALL_PAYMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="date"
              aria-label="Desde"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-1/2 rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-2 py-2 text-[11px] text-[#F5EFE3]"
            />
            <input
              type="date"
              aria-label="Hasta"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-1/2 rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-2 py-2 text-[11px] text-[#F5EFE3]"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-2.5 text-[11px] text-[#A3A3A3]">
          <label className="inline-flex items-center gap-2 cursor-pointer text-[#D6CFC2]">
            <input
              id="admin-include-expired"
              type="checkbox"
              checked={includeExpired}
              onChange={(e) => setIncludeExpired(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-[#C6A66B]/40 bg-[#101010] accent-[#C6A66B]"
            />
            <span>Incluir pedidos caducados (ocultos por defecto tras 7 días sin confirmar)</span>
          </label>
        </div>
      </div>

      {/* Tabla de pedidos */}
      <div className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#C6A66B]/15 bg-[#141414] text-[11px] uppercase tracking-wider text-[#A3A3A3]">
                <th className="px-4 py-3">Folio</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Cliente / Modo</th>
                <th className="px-4 py-3">Contacto</th>
                <th className="px-4 py-3 text-center">Pzas</th>
                <th className="px-4 py-3 text-right">Importe</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Pago</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {!orders.length ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-[#A3A3A3]">
                    {loading ? 'Cargando pedidos...' : 'No se encontraron pedidos con estos filtros.'}
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono font-semibold text-[#C6A66B] whitespace-nowrap">
                      {o.orderNumber}
                    </td>
                    <td className="px-4 py-3 text-[#A3A3A3] whitespace-nowrap">
                      {formatDateMx(o.created)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#F5EFE3]">{o.customerName}</p>
                      <p className="text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                        {o.orderOrigin === 'direct_sale' || o.captureMode === 'vendedor'
                          ? `Venta Directa${o.sellerName ? ` · ${o.sellerName}` : ''}`
                          : 'Cliente directo'}
                      </p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-[#D6CFC2]">
                      {o.customerPhone ? (
                        <span>{o.customerPhone}</span>
                      ) : o.customerEmail ? (
                        <span className="text-[11px] text-[#A3A3A3]">{o.customerEmail}</span>
                      ) : (
                        <span className="text-[#666]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center text-[#F5EFE3]">{o.itemsCount}</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#F5EFE3] whitespace-nowrap">
                      {formatMxn(o.totalCents)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${
                          ORDER_STATUS_BADGE[o.orderStatus] || 'border-white/15 text-white'
                        }`}
                      >
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${
                          PAYMENT_STATUS_BADGE[o.paymentStatus] || 'border-white/15 text-white'
                        }`}
                      >
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void openDetail(o.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#C6A66B]/30 px-2.5 py-1 text-[11px] text-[#DFC592] hover:bg-[#C6A66B]/15"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Gestionar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de detalle del pedido */}
      {selectedId && (
        <div className="fixed inset-0 z-50 flex items-start justify-end bg-black/75 backdrop-blur-xs">
          <div className="h-full w-full max-w-2xl overflow-y-auto border-l border-[#C6A66B]/25 bg-[#141414] p-5 sm:p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#C6A66B]/15 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66B]">
                  Detalle de pedido
                </p>
                <h2 className="mt-0.5 font-display text-2xl text-[#F5EFE3]">
                  {detail?.order.orderNumber || 'Cargando...'}
                </h2>
                {detail && (
                  <p className="text-xs text-[#A3A3A3]">
                    {[
                      detail.order.customerName,
                      detail.order.customerPhone,
                      detail.order.customerEmail,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {detail && (
                  <>
                    {buildWhatsappUrl(detail.order) && (
                      <a
                        href={buildWhatsappUrl(detail.order) || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/25"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#C6A66B]/30 px-2.5 py-1.5 text-xs text-[#F5EFE3] hover:bg-white/5"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Imprimir
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(null)
                    setDetail(null)
                  }}
                  aria-label="Cerrar detalle"
                  className="rounded-lg p-1.5 text-[#A3A3A3] hover:bg-white/5 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {detailLoading || !detail ? (
              <p className="py-12 text-center text-xs text-[#A3A3A3]">Cargando detalle...</p>
            ) : (
              <>
                {/* Transiciones de estado */}
                <section className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C6A66B]">
                      Ciclo de vida del pedido
                    </h3>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        ORDER_STATUS_BADGE[detail.order.orderStatus] || ''
                      }`}
                    >
                      Actual: {detail.order.orderStatus}
                    </span>
                  </div>

                  {detail.order.allowedNextStatuses.length > 0 ? (
                    <>
                      <input
                        type="text"
                        value={statusNote}
                        onChange={(e) => setStatusNote(e.target.value)}
                        placeholder="Comentario opcional (OBLIGATORIO si vas a cancelar el pedido)..."
                        className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                      />
                      <div className="flex flex-wrap gap-2">
                        {detail.order.allowedNextStatuses.map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={savingAction}
                            onClick={() => void handleTransition(st)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                              st === 'Cancelado'
                                ? 'border border-rose-500/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                                : 'bg-[#C6A66B] text-[#101010] hover:bg-[#DFC592]'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                            Pasar a: {st}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-[#A3A3A3]">
                      Este pedido se encuentra en estado final ({detail.order.orderStatus}).
                      {detail.order.cancelReason && ` Motivo: ${detail.order.cancelReason}`}
                    </p>
                  )}
                </section>

                {/* Partidas y ajustes auditados */}
                <section className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4 space-y-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C6A66B]">
                    Productos y ajustes auditados
                  </h3>
                  <div className="space-y-2">
                    {detail.items.map((it) => (
                      <div
                        key={it.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-[#121212] px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-[#F5EFE3]">{it.productName}</p>
                          <p className="text-[11px] text-[#A3A3A3]">
                            {it.presentation} · {formatMxn(it.unitPriceCents)} c/u
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={1}
                            max={99}
                            disabled={!isOperatorOrAdmin}
                            aria-label={`Cantidad ${it.productName}`}
                            value={itemQtyMap[it.id] ?? it.quantity}
                            onChange={(e) =>
                              setItemQtyMap((prev) => ({
                                ...prev,
                                [it.id]: Math.max(1, parseInt(e.target.value, 10) || 1),
                              }))
                            }
                            className="w-16 rounded border border-[#C6A66B]/25 bg-[#1A1A1A] px-2 py-1 text-center text-xs text-[#F5EFE3] disabled:opacity-60"
                          />
                          <span className="w-20 text-right font-semibold text-[#DFC592]">
                            {formatMxn(it.unitPriceCents * (itemQtyMap[it.id] ?? it.quantity))}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-[11px] text-[#A3A3A3] mb-1">
                        Descuento autorizado (MXN)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        disabled={!isOperatorOrAdmin}
                        value={discountMxn}
                        onChange={(e) => setDiscountMxn(e.target.value)}
                        className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-1.5 text-xs text-[#F5EFE3] disabled:opacity-60"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#A3A3A3] mb-1">
                        Costo entrega acordado (MXN)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        disabled={!isOperatorOrAdmin}
                        value={deliveryMxn}
                        onChange={(e) => setDeliveryMxn(e.target.value)}
                        className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-1.5 text-xs text-[#F5EFE3] disabled:opacity-60"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#A3A3A3] mb-1">
                        Modalidad de entrega
                      </label>
                      <input
                        type="text"
                        disabled={!isOperatorOrAdmin}
                        value={deliveryMethod}
                        onChange={(e) => setDeliveryMethod(e.target.value)}
                        className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-1.5 text-xs text-[#F5EFE3] disabled:opacity-60"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="admin-order-production-date"
                        className="block text-[11px] text-[#A3A3A3] mb-1"
                      >
                        Fecha de producción
                      </label>
                      <input
                        id="admin-order-production-date"
                        type="date"
                        disabled={!isOperatorOrAdmin}
                        value={productionDate}
                        onChange={(e) => setProductionDate(e.target.value)}
                        className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-1.5 text-xs text-[#F5EFE3] disabled:opacity-60"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-order-delivery-date"
                        className="block text-[11px] text-[#A3A3A3] mb-1"
                      >
                        Fecha de entrega
                      </label>
                      <input
                        id="admin-order-delivery-date"
                        type="date"
                        disabled={!isOperatorOrAdmin}
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-1.5 text-xs text-[#F5EFE3] disabled:opacity-60"
                      />
                    </div>
                  </div>

                  {detail.order.customerNotes && (
                    <div className="rounded-lg border border-white/10 bg-[#121212] p-3 text-xs">
                      <span className="text-[10px] uppercase text-[#C6A66B]">
                        Comentarios del cliente:
                      </span>
                      <p className="mt-1 text-[#D6CFC2]">{detail.order.customerNotes}</p>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] text-[#A3A3A3] mb-1">
                      Notas internas (privadas — nunca visibles al cliente)
                    </label>
                    <textarea
                      rows={2}
                      disabled={!isOperatorOrAdmin}
                      value={internalNotes}
                      onChange={(e) => setInternalNotes(e.target.value)}
                      placeholder="Ej. Entregar el viernes a las 4 pm en recepción..."
                      className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3] disabled:opacity-60"
                    />
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-3">
                    <div className="text-xs">
                      <span className="text-[#A3A3A3]">Total vigente: </span>
                      <span className="text-base font-semibold text-[#F5EFE3]">
                        {formatMxn(detail.order.totalCents)}
                      </span>
                    </div>
                    {isOperatorOrAdmin ? (
                      <button
                        type="button"
                        disabled={savingAction}
                        onClick={() => void handleSaveAdjustments()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/40 bg-[#C6A66B]/15 px-3.5 py-2 text-xs font-semibold text-[#DFC592] hover:bg-[#C6A66B]/25"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Guardar ajustes
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#A3A3A3]">
                        Edición de partidas restringida a Operador / Administrador
                      </span>
                    )}
                  </div>
                </section>

                {/* Pagos informativos */}
                <section className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C6A66B]">
                      <CreditCard className="h-3.5 w-3.5" />
                      Pagos informativos (sin cobro electrónico)
                    </h3>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${
                        PAYMENT_STATUS_BADGE[detail.order.paymentStatus] || ''
                      }`}
                    >
                      {detail.order.paymentStatus}
                    </span>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-4">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={payAmountMxn}
                      onChange={(e) => setPayAmountMxn(e.target.value)}
                      placeholder="Importe MXN"
                      className="rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-2.5 py-1.5 text-xs text-[#F5EFE3]"
                    />
                    <select
                      value={payMethod}
                      onChange={(e) => setPayMethod(e.target.value)}
                      className="rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-2.5 py-1.5 text-xs text-[#F5EFE3]"
                    >
                      <option value="Transferencia">Transferencia</option>
                      <option value="Efectivo">Efectivo</option>
                      <option value="Tarjeta">Tarjeta</option>
                      <option value="Otro">Otro</option>
                    </select>
                    <input
                      type="text"
                      value={payRef}
                      onChange={(e) => setPayRef(e.target.value)}
                      placeholder="Referencia opcional"
                      className="rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-2.5 py-1.5 text-xs text-[#F5EFE3]"
                    />
                    <button
                      type="button"
                      disabled={savingAction}
                      onClick={() => void handleRecordPayment()}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                    >
                      Registrar pago
                    </button>
                  </div>

                  {detail.payments.length > 0 && (
                    <ul className="space-y-1.5 pt-1 text-xs">
                      {detail.payments.map((p) => (
                        <li
                          key={p.id}
                          className="flex items-center justify-between rounded-lg bg-[#121212] px-3 py-1.5"
                        >
                          <span>
                            <strong className="text-emerald-300">
                              {formatMxn(p.amountCents)}
                            </strong>{' '}
                            · {p.paymentMethod} {p.reference ? `(${p.reference})` : ''}
                          </span>
                          <span className="text-[11px] text-[#A3A3A3]">
                            {formatDateMx(p.created)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Historial de estados */}
                <section className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4 space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C6A66B]">
                    Historial de cambios
                  </h3>
                  {!detail.history.length ? (
                    <p className="text-xs text-[#A3A3A3]">Sin cambios registrados.</p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {detail.history.map((h) => (
                        <li
                          key={h.id}
                          className="rounded-lg border border-white/5 bg-[#121212] px-3 py-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-medium text-[#F5EFE3]">
                              {h.previousStatus ? `${h.previousStatus} → ` : ''}
                              <strong className="text-[#C6A66B]">{h.newStatus}</strong>
                            </span>
                            <span className="text-[10px] text-[#A3A3A3]">
                              {formatDateMx(h.created)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#A3A3A3]">Por: {h.changedBy}</p>
                          {h.notes && <p className="mt-1 text-xs text-[#D6CFC2]">{h.notes}</p>}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
