import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  PackageCheck,
  Play,
  Printer,
  RefreshCw,
  Scale,
} from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'
import {
  adminApi,
  AdminApiError,
  formatDateMx,
  type ProductionOrderDetailResponse,
  type ProductionOrderStatus,
  type ProductionOrderSummary,
} from '../adminApi'

const OP_STATUS_LABELS: Record<ProductionOrderStatus, string> = {
  generada: 'Generada',
  en_proceso: 'En proceso',
  completada: 'Completada',
  cancelada: 'Cancelada',
}

const OP_STATUS_BADGE: Record<ProductionOrderStatus, string> = {
  generada: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
  en_proceso: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
  completada: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
  cancelada: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
}

function formatWeight(grams: number): string {
  const g = Math.max(0, Math.round(grams || 0))
  if (g >= 1000) {
    return `${(g / 1000).toFixed(2)} kg (${g.toLocaleString('es-MX')} g)`
  }
  return `${g.toLocaleString('es-MX')} g`
}

export function AdminProductionPtPage() {
  const { token } = useAdminAuth()

  const [orders, setOrders] = useState<ProductionOrderSummary[]>([])
  const [targetDate, setTargetDate] = useState('')
  const [notes, setNotes] = useState('')
  const [pendingCount, setPendingCount] = useState<number>(0)
  const [pendingFolios, setPendingFolios] = useState<string[]>([])

  const [selectedDetail, setSelectedDetail] = useState<ProductionOrderDetailResponse | null>(null)
  const [familyFilter, setFamilyFilter] = useState('all')

  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const loadPending = useCallback(
    async (dateStr?: string) => {
      if (!token) return
      try {
        const res = await adminApi.getPendingProductionOrders(token, 'PT', dateStr || undefined)
        setPendingCount(res.pendingCount)
        setPendingFolios(res.pendingFolios)
        if (!dateStr) {
          setTargetDate(res.targetDate)
        }
      } catch {
        setPendingCount(0)
        setPendingFolios([])
      }
    },
    [token]
  )

  const openDetail = useCallback(
    async (id: string) => {
      if (!token) return
      setDetailLoading(true)
      setError(null)
      try {
        const res = await adminApi.getProductionOrderDetail(token, id)
        setSelectedDetail(res)
        setFamilyFilter('all')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No fue posible abrir la Orden PT.')
      } finally {
        setDetailLoading(false)
      }
    },
    [token]
  )

  const loadOrders = useCallback(
    async (autoSelectFirst = false) => {
      if (!token) return
      setLoading(true)
      setError(null)
      try {
        const res = await adminApi.getProductionOrders(token, { type: 'PT' })
        setOrders(res.orders)
        if (autoSelectFirst) {
          if (res.defaultTargetDate) {
            setTargetDate((prev) => prev || res.defaultTargetDate)
          }
          if (res.orders.length > 0) {
            void openDetail(res.orders[0].id)
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar Órdenes de Producción PT.')
      } finally {
        setLoading(false)
      }
    },
    [token, openDetail]
  )

  useEffect(() => {
    void loadOrders(true)
  }, [loadOrders])

  useEffect(() => {
    if (targetDate) {
      void loadPending(targetDate)
    }
  }, [targetDate, loadPending])

  const handleGenerate = async () => {
    if (!token || generating) return
    setGenerating(true)
    setError(null)
    setFeedback(null)
    try {
      const res = await adminApi.generateProductionOrder(token, {
        orderType: 'PT',
        productionDate: targetDate || undefined,
        notes: notes.trim() || undefined,
      })
      if (!res.created) {
        setError(res.message)
      } else {
        setFeedback(
          `Orden de Producción PT ${res.order.code} generada: ${res.order.totalContainers} unidades (${formatWeight(
            res.order.totalGrams
          )}) de ${res.order.sourceOrdersCount} pedido(s). Los pedidos avanzaron a "Orden Producción PT".`
        )
        setNotes('')
        setSelectedDetail({
          order: res.order,
          items: res.items,
          families: res.families,
          containerSummary: res.containerSummary,
          productTotals: res.productTotals,
        })
        setFamilyFilter('all')
        await Promise.all([loadOrders(false), loadPending(targetDate)])
      }
    } catch (err) {
      if (err instanceof AdminApiError) setError(err.message)
      else setError('No fue posible generar la Orden de Producción PT.')
    } finally {
      setGenerating(false)
    }
  }

  const handleStatusChange = async (nextStatus: ProductionOrderStatus) => {
    if (!token || !selectedDetail || updatingStatus) return
    setUpdatingStatus(true)
    setError(null)
    setFeedback(null)
    try {
      await adminApi.updateProductionOrderStatus(token, selectedDetail.order.id, nextStatus)
      setFeedback(
        `Orden ${selectedDetail.order.code} actualizada a "${OP_STATUS_LABELS[nextStatus]}".`
      )
      await Promise.all([
        openDetail(selectedDetail.order.id),
        loadOrders(false),
        loadPending(targetDate),
      ])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el estatus de la orden.')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const visibleFamilies = useMemo(() => {
    if (!selectedDetail) return []
    if (familyFilter === 'all') return selectedDetail.families
    return selectedDetail.families.filter((f) => f.familyName === familyFilter)
  }, [selectedDetail, familyFilter])

  const visibleProductTotals = useMemo(() => {
    const totals = selectedDetail?.productTotals || []
    if (familyFilter === 'all') return totals
    return totals.filter((p) => p.familyName === familyFilter)
  }, [selectedDetail, familyFilter])

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#C6A66B]/20 pb-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
            Envasado y Materia Prima a Granel · PI-MXT-002
          </p>
          <h1 className="mt-1 flex items-center gap-2.5 font-display text-3xl text-[#F5EFE3]">
            <PackageCheck className="h-7 w-7 text-[#C6A66B]" />
            Orden de Producción PT (Producto Terminado)
          </h1>
          <p className="mt-1 text-xs text-[#A3A3A3]">
            Calcula las cantidades exactas a envasar por familia, producto y gramaje, más el peso total de materia prima a granel. Al generarse, los pedidos incluidos avanzan a{' '}
            <strong className="text-violet-300">Orden Producción PT</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void loadOrders(false)
            void loadPending(targetDate)
          }}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#C6A66B]/25 bg-[#1A1A1A] px-3 py-2 text-xs text-[#F5EFE3] hover:bg-white/5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{feedback}</p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {/* Generador manual + aviso de corte automático 4:01 PM */}
      <section className="rounded-2xl border border-[#C6A66B]/30 bg-[#1A1A1A] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-[#DFC592]">
            <Clock className="h-4 w-4 text-[#C6A66B]" />
            <span>
              Corte automático diario a las <strong>16:01 h CDMX</strong> (1 min después de EV) · Opción manual disponible abajo.
            </span>
          </div>
          <span
            id="op-pt-pending-count"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${
              pendingCount > 0
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-white/10 bg-[#101010] text-[#A3A3A3]'
            }`}
          >
            {pendingCount} pedido(s) confirmado(s) pendiente(s) de PT
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <label htmlFor="op-pt-date" className="block text-[11px] text-[#A3A3A3] mb-1">
              Fecha de producción objetivo
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#C6A66B]" />
              <input
                id="op-pt-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] py-2 pl-9 pr-3 text-xs text-[#F5EFE3]"
              />
            </div>
          </div>

          <div className="sm:col-span-5">
            <label htmlFor="op-pt-notes" className="block text-[11px] text-[#A3A3A3] mb-1">
              Notas de producción / lote (opcional)
            </label>
            <input
              id="op-pt-notes"
              type="text"
              maxLength={300}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Lote de envasado matutino..."
              className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
            />
          </div>

          <div className="sm:col-span-4 flex items-end">
            <button
              id="op-pt-generate-btn"
              type="button"
              disabled={generating}
              onClick={() => void handleGenerate()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#C6A66B] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#101010] hover:bg-[#DFC592] disabled:opacity-60"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Calculando PT...
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Generar Orden PT (Producto)
                </>
              )}
            </button>
          </div>
        </div>

        {pendingFolios.length > 0 && (
          <p className="text-[11px] text-[#A3A3A3]">
            Folios confirmados listos para este corte PT:{' '}
            <span className="font-mono text-[#D6CFC2]">{pendingFolios.join(', ')}</span>
          </p>
        )}
      </section>

      {/* Historial + Detalle PT */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C6A66B]">
            Órdenes PT generadas ({orders.length})
          </h2>

          {!orders.length ? (
            <div className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-6 text-center text-xs text-[#A3A3A3]">
              {loading
                ? 'Cargando órdenes PT...'
                : 'Aún no hay Órdenes de Producción PT generadas.'}
            </div>
          ) : (
            <div className="space-y-2.5">
              {orders.map((op) => {
                const isSelected = selectedDetail?.order.id === op.id
                return (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => void openDetail(op.id)}
                    className={`w-full rounded-xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-[#C6A66B] bg-[#C6A66B]/15'
                        : 'border-[#C6A66B]/20 bg-[#1A1A1A] hover:border-[#C6A66B]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#C6A66B]">
                        {op.code}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                          OP_STATUS_BADGE[op.status] || ''
                        }`}
                      >
                        {OP_STATUS_LABELS[op.status] || op.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#F5EFE3]">
                      Fecha producción: <strong>{op.productionDate}</strong>
                    </p>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-[#A3A3A3]">
                      <span>
                        {op.totalContainers} u. · {formatWeight(op.totalGrams)}
                      </span>
                      <span>{op.triggerMode === 'auto_16h' ? 'Auto 4:01 PM' : 'Manual'}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Detalle PT: Resumen Materia Prima + Desglose por Familia */}
        <div className="lg:col-span-8">
          {detailLoading ? (
            <div className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-12 text-center text-xs text-[#A3A3A3]">
              Cargando desglose PT...
            </div>
          ) : !selectedDetail ? (
            <div className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-12 text-center text-xs text-[#A3A3A3]">
              Selecciona una Orden de Producción PT o genera un corte para consultar cantidades por gramaje y materia prima total.
            </div>
          ) : (
            <div
              id="op-pt-detail-card"
              className="rounded-2xl border border-[#C6A66B]/30 bg-[#1A1A1A] p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#C6A66B]/20 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-mono text-xl font-semibold text-[#C6A66B]">
                      {selectedDetail.order.code}
                    </h2>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        OP_STATUS_BADGE[selectedDetail.order.status] || ''
                      }`}
                    >
                      {OP_STATUS_LABELS[selectedDetail.order.status]}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#A3A3A3]">
                    Fecha producción: <strong className="text-[#F5EFE3]">{selectedDetail.order.productionDate}</strong> ·
                    Generada: {formatDateMx(selectedDetail.order.created)} ·{' '}
                    {selectedDetail.order.triggerMode === 'auto_16h' ? 'Automática 4:01 PM' : 'Manual'}
                  </p>
                  {selectedDetail.order.notes && (
                    <p className="mt-1 text-xs text-[#D6CFC2]">Nota: {selectedDetail.order.notes}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/30 px-3 py-1.5 text-xs text-[#F5EFE3] hover:bg-white/5"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Imprimir hoja PT
                </button>
              </div>

              {/* Resumen cuantitativo PT */}
              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <div className="rounded-xl border border-[#C6A66B]/20 bg-[#101010] p-3.5">
                  <p className="text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                    Unidades PT a envasar
                  </p>
                  <p id="op-pt-total-units" className="mt-1 text-2xl font-semibold text-[#C6A66B]">
                    {selectedDetail.order.totalContainers}
                  </p>
                </div>
                <div className="rounded-xl border border-[#C6A66B]/20 bg-[#101010] p-3.5">
                  <p className="text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                    Materia prima total (granel)
                  </p>
                  <p id="op-pt-total-weight" className="mt-1 text-lg font-semibold text-emerald-300">
                    {formatWeight(selectedDetail.order.totalGrams)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#C6A66B]/20 bg-[#101010] p-3.5">
                  <p className="text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                    Pedidos incluidos ({selectedDetail.order.sourceOrdersCount})
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selectedDetail.order.sourceOrderNumbers.map((folio) => (
                      <Link
                        key={folio}
                        to={`/admin/pedidos?folio=${encodeURIComponent(folio)}`}
                        className="rounded border border-[#C6A66B]/30 bg-[#1A1A1A] px-2 py-0.5 font-mono text-[10px] text-[#DFC592] hover:bg-[#C6A66B]/15"
                      >
                        {folio}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Acciones de estatus + filtro por familia */}
              <div className="no-print flex flex-wrap items-center justify-between gap-3 border-y border-white/10 py-3">
                <div className="flex flex-wrap gap-2">
                  {selectedDetail.order.allowedNextStatuses.map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={updatingStatus}
                      onClick={() => void handleStatusChange(st)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                        st === 'cancelada'
                          ? 'border border-rose-500/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                          : 'bg-[#C6A66B] text-[#101010] hover:bg-[#DFC592]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Pasar a: {OP_STATUS_LABELS[st]}
                    </button>
                  ))}
                </div>

                <select
                  id="op-pt-family-filter"
                  aria-label="Filtrar por familia PT"
                  value={familyFilter}
                  onChange={(e) => setFamilyFilter(e.target.value)}
                  className="rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-1.5 text-xs text-[#F5EFE3]"
                >
                  <option value="all">Todas las familias ({selectedDetail.families.length})</option>
                  {selectedDetail.families.map((f) => (
                    <option key={f.familyName} value={f.familyName}>
                      {f.familyName} ({formatWeight(f.totalGrams)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Bloque 1: Resumen consolidado de materia prima a granel por producto */}
              {visibleProductTotals.length > 0 && (
                <div
                  id="op-pt-raw-materials"
                  className="overflow-hidden rounded-xl border border-emerald-500/30 bg-[#101010]"
                >
                  <div className="flex items-center justify-between bg-emerald-950/30 px-4 py-2.5 border-b border-emerald-500/20">
                    <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-300">
                      <Scale className="h-4 w-4" />
                      Materia prima a granel por producto (reunir del empaque original)
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/5 text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                          <th className="px-4 py-2">Familia</th>
                          <th className="px-4 py-2">Producto</th>
                          <th className="px-4 py-2 text-center">Presentaciones</th>
                          <th className="px-4 py-2 text-right">Unidades PT</th>
                          <th className="px-4 py-2 text-right">Peso total requerido</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {visibleProductTotals.map((pt) => (
                          <tr key={`${pt.familyName}-${pt.productName}`}>
                            <td className="px-4 py-2.5 text-[#A3A3A3]">{pt.familyName}</td>
                            <td className="px-4 py-2.5 font-medium text-[#F5EFE3]">
                              {pt.productName}
                            </td>
                            <td className="px-4 py-2.5 text-center text-[#A3A3A3]">
                              {pt.presentationsCount}
                            </td>
                            <td className="px-4 py-2.5 text-right font-mono text-[#F5EFE3]">
                              {pt.totalUnits}
                            </td>
                            <td className="px-4 py-2.5 text-right font-mono font-semibold text-emerald-300">
                              {formatWeight(pt.totalGrams)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Bloque 2: Desglose de envasado por Familia y Gramaje */}
              <div className="space-y-4">
                {visibleFamilies.map((fam) => (
                  <div
                    key={fam.familyName}
                    data-op-pt-family={fam.familyName}
                    className="overflow-hidden rounded-xl border border-[#C6A66B]/25 bg-[#101010]"
                  >
                    <div className="flex items-center justify-between bg-[#161616] px-4 py-2.5 border-b border-[#C6A66B]/20">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C6A66B]">
                        {fam.familyName}
                      </h3>
                      <span className="text-xs font-semibold text-[#F5EFE3]">
                        {fam.totalContainers} u. · {formatWeight(fam.totalGrams)}
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-white/5 text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                            <th className="px-4 py-2">Producto</th>
                            <th className="px-4 py-2">Presentación / Gramaje</th>
                            <th className="px-4 py-2 text-right">Cant. a envasar</th>
                            <th className="px-4 py-2 text-right">Peso total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {fam.items.map((it) => (
                            <tr key={it.id}>
                              <td className="px-4 py-2.5 font-medium text-[#F5EFE3]">
                                {it.productName}
                              </td>
                              <td className="px-4 py-2.5 text-[#D6CFC2]">{it.presentation}</td>
                              <td className="px-4 py-2.5 text-right font-mono text-sm font-semibold text-[#C6A66B]">
                                {it.quantity}
                              </td>
                              <td className="px-4 py-2.5 text-right font-mono text-emerald-300">
                                {formatWeight(it.totalGrams)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
