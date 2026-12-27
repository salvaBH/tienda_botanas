import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'
import {
  adminApi,
  ALL_ORDER_STATUSES,
  formatDateMx,
  formatMxn,
  ORDER_STATUS_BADGE,
  PAYMENT_STATUS_BADGE,
  type DashboardResponse,
} from '../adminApi'

export function AdminDashboardPage() {
  const { token } = useAdminAuth()
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const res = await adminApi.getDashboard(token, {
        from: fromDate || undefined,
        to: toDate || undefined,
        status: statusFilter,
      })
      setData(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando indicadores.')
    } finally {
      setLoading(false)
    }
  }, [token, fromDate, toDate, statusFilter])

  useEffect(() => {
    void load()
  }, [load])

  const m = data?.metrics

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
            Indicadores en tiempo real
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#F5EFE3]">Dashboard Comercial</h1>
          <p className="mt-1 text-xs text-[#A3A3A3]">
            Datos reales calculados desde PocketBase. Los pedidos cancelados se excluyen de ventas efectivas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            aria-label="Desde"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-lg border border-[#C6A66B]/25 bg-[#1A1A1A] px-2.5 py-1.5 text-xs text-[#F5EFE3]"
          />
          <input
            type="date"
            aria-label="Hasta"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-lg border border-[#C6A66B]/25 bg-[#1A1A1A] px-2.5 py-1.5 text-xs text-[#F5EFE3]"
          />
          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-[#C6A66B]/25 bg-[#1A1A1A] px-2.5 py-1.5 text-xs text-[#F5EFE3]"
          >
            <option value="all">Todos los estados</option>
            {ALL_ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/30 bg-[#1A1A1A] px-3 py-1.5 text-xs text-[#C6A66B] hover:bg-[#C6A66B]/10"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Separación explícita: Pedidos solicitados vs Ingresos entregados vs Pagos registrados */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#C6A66B]/25 bg-[#1A1A1A] p-4">
          <div className="flex items-center justify-between text-xs text-[#A3A3A3]">
            <span>Importe pedidos solicitados</span>
            <ShoppingBag className="h-4 w-4 text-[#C6A66B]" />
          </div>
          <p className="mt-2 font-display text-2xl text-[#F5EFE3]">
            {m ? formatMxn(m.registeredAmountCents) : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#A3A3A3]">
            No cancelados · Ticket prom.: {m ? formatMxn(m.averageTicketCents) : '—'}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-[#1A1A1A] p-4">
          <div className="flex items-center justify-between text-xs text-[#A3A3A3]">
            <span>Importe pedidos entregados</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-display text-2xl text-emerald-300">
            {m ? formatMxn(m.deliveredAmountCents) : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#A3A3A3]">
            {m?.ordersDelivered ?? 0} pedido(s) entregados
          </p>
        </div>

        <div className="rounded-xl border border-sky-500/30 bg-[#1A1A1A] p-4">
          <div className="flex items-center justify-between text-xs text-[#A3A3A3]">
            <span>Pagos registrados (informativo)</span>
            <DollarSign className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 font-display text-2xl text-sky-200">
            {m ? formatMxn(m.recordedPaymentsCents) : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#A3A3A3]">
            Cobros efectivos capturados en panel
          </p>
        </div>

        <div className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4">
          <div className="flex items-center justify-between text-xs text-[#A3A3A3]">
            <span>Clientes registrados</span>
            <Users className="h-4 w-4 text-[#C6A66B]" />
          </div>
          <p className="mt-2 font-display text-2xl text-[#F5EFE3]">
            {m?.totalCustomers ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-[#A3A3A3]">
            Recurrentes (&gt;1 pedido): {m?.recurringCustomers ?? 0}
          </p>
        </div>
      </div>

      {/* Contadores operativos */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-[#C6A66B]/15 bg-[#161616] p-3.5">
          <p className="text-[11px] text-[#A3A3A3]">Recibidos hoy</p>
          <p className="mt-1 text-xl font-semibold text-[#F5EFE3]">{m?.ordersToday ?? 0}</p>
        </div>
        <div className="rounded-xl border border-amber-400/25 bg-[#161616] p-3.5">
          <p className="flex items-center gap-1 text-[11px] text-amber-200">
            <Clock className="h-3 w-3" /> Pendientes
          </p>
          <p className="mt-1 text-xl font-semibold text-amber-200">{m?.ordersPending ?? 0}</p>
        </div>
        <div className="rounded-xl border border-sky-400/25 bg-[#161616] p-3.5">
          <p className="text-[11px] text-sky-200">En curso / Confirmados</p>
          <p className="mt-1 text-xl font-semibold text-sky-200">{m?.ordersConfirmed ?? 0}</p>
        </div>
        <div className="rounded-xl border border-emerald-400/25 bg-[#161616] p-3.5">
          <p className="text-[11px] text-emerald-200">Entregados</p>
          <p className="mt-1 text-xl font-semibold text-emerald-200">{m?.ordersDelivered ?? 0}</p>
        </div>
        <div className="rounded-xl border border-rose-400/25 bg-[#161616] p-3.5">
          <p className="flex items-center gap-1 text-[11px] text-rose-200">
            <XCircle className="h-3 w-3" /> Cancelados
          </p>
          <p className="mt-1 text-xl font-semibold text-rose-200">{m?.ordersCancelled ?? 0}</p>
        </div>
        <div className="rounded-xl border border-[#C6A66B]/20 bg-[#161616] p-3.5">
          <p className="flex items-center gap-1 text-[11px] text-[#A3A3A3]">
            <AlertTriangle className="h-3 w-3 text-amber-300" /> Agotados
          </p>
          <p className="mt-1 text-xl font-semibold text-[#F5EFE3]">
            {m?.outOfStockVariantsCount ?? 0}
          </p>
        </div>
      </div>

      {/* Dos columnas: Últimos pedidos + Productos más solicitados */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl text-[#F5EFE3]">Pedidos recientes</h2>
            <Link
              to="/admin/pedidos"
              className="inline-flex items-center gap-1 text-xs text-[#C6A66B] hover:underline"
            >
              Ver todos <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {!data?.recentOrders.length ? (
            <p className="py-8 text-center text-xs text-[#A3A3A3]">
              Aún no hay pedidos que coincidan con este filtro.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#C6A66B]/15 text-[11px] uppercase tracking-wider text-[#A3A3A3]">
                    <th className="py-2 pr-3">Folio</th>
                    <th className="py-2 pr-3">Cliente</th>
                    <th className="py-2 pr-3">Fecha</th>
                    <th className="py-2 pr-3">Estado</th>
                    <th className="py-2 pr-3">Pago</th>
                    <th className="py-2 text-right">Importe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.recentOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 pr-3 font-mono font-semibold text-[#C6A66B]">
                        <Link to={`/admin/pedidos?folio=${encodeURIComponent(o.orderNumber)}`}>
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3 text-[#F5EFE3]">
                        <div>{o.customerName}</div>
                        <div className="text-[11px] text-[#A3A3A3]">{o.customerPhone}</div>
                      </td>
                      <td className="py-2.5 pr-3 text-[#A3A3A3] whitespace-nowrap">
                        {formatDateMx(o.created)}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                            ORDER_STATUS_BADGE[o.orderStatus] || 'border-white/15 text-white'
                          }`}
                        >
                          {o.orderStatus}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                            PAYMENT_STATUS_BADGE[o.paymentStatus] || 'border-white/15 text-white'
                          }`}
                        >
                          {o.paymentStatus}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-semibold text-[#F5EFE3]">
                        {formatMxn(o.totalCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl text-[#F5EFE3]">Más solicitados</h2>
            <TrendingUp className="h-4 w-4 text-[#C6A66B]" />
          </div>
          {!data?.topProducts.length ? (
            <p className="py-8 text-center text-xs text-[#A3A3A3]">
              Sin datos de productos solicitados todavía.
            </p>
          ) : (
            <ul className="space-y-3">
              {data.topProducts.map((tp, idx) => (
                <li
                  key={tp.productName}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-[#141414] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-[#F5EFE3]">
                      <span className="mr-1.5 text-[#C6A66B]">#{idx + 1}</span>
                      {tp.productName}
                    </p>
                    <p className="text-[11px] text-[#A3A3A3]">
                      {tp.units} unidad(es) · {tp.ordersCount} pedido(s)
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-[#DFC592]">
                    {formatMxn(tp.revenueCents)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
