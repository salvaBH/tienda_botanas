import { useCallback, useEffect, useState } from 'react'
import { BarChart3, Download, RefreshCw } from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'
import { adminApi, formatMxn, type ReportsResponse } from '../adminApi'

export function AdminReportsPage() {
  const { token, isAdmin } = useAdminAuth()
  const [data, setData] = useState<ReportsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const res = await adminApi.getReports(token, {
        from: fromDate || undefined,
        to: toDate || undefined,
      })
      setData(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando reportes.')
    } finally {
      setLoading(false)
    }
  }, [token, fromDate, toDate])

  useEffect(() => {
    void load()
  }, [load])

  const s = data?.summary
  const maxCatRevenue = Math.max(1, ...(data?.byCategory.map((c) => c.revenueCents) || [1]))
  const maxProdRevenue = Math.max(1, ...(data?.byProduct.map((p) => p.revenueCents) || [1]))

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
            Analítica comercial real
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#F5EFE3]">Reportes Comerciales</h1>
          <p className="mt-1 text-xs text-[#A3A3A3]">
            Fórmulas transparentes: los pedidos con estado Cancelado se excluyen de ventas efectivas y ticket promedio.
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
          {isAdmin && (
            <button
              type="button"
              onClick={() =>
                token &&
                void adminApi.downloadOrdersCsv(token, {
                  from: fromDate || undefined,
                  to: toDate || undefined,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/35 bg-[#C6A66B]/10 px-3 py-1.5 text-xs font-medium text-[#DFC592] hover:bg-[#C6A66B]/20"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar pedidos CSV
            </button>
          )}
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/25 bg-[#1A1A1A] px-3 py-1.5 text-xs text-[#F5EFE3]"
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

      {/* Resumen financiero informativo */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4">
          <p className="text-xs text-[#A3A3A3]">Ventas solicitadas (no canceladas)</p>
          <p className="mt-1 font-display text-2xl text-[#F5EFE3]">
            {s ? formatMxn(s.effectiveTotalCents) : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#A3A3A3]">
            {s?.effectiveOrdersCount ?? 0} pedido(s) · Ticket promedio:{' '}
            {s ? formatMxn(s.averageTicketCents) : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-500/30 bg-[#1A1A1A] p-4">
          <p className="text-xs text-[#A3A3A3]">Pagos registrados</p>
          <p className="mt-1 font-display text-2xl text-emerald-300">
            {s ? formatMxn(s.recordedPaymentsCents) : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#A3A3A3]">
            Entregados: {s ? formatMxn(s.deliveredTotalCents) : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-amber-500/30 bg-[#1A1A1A] p-4">
          <p className="text-xs text-[#A3A3A3]">Importe pendiente de cobro</p>
          <p className="mt-1 font-display text-2xl text-amber-200">
            {s ? formatMxn(s.pendingCollectionCents) : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#A3A3A3]">
            Suma de (Total − Pagado) en pedidos activos
          </p>
        </div>
        <div className="rounded-xl border border-rose-500/30 bg-[#1A1A1A] p-4">
          <p className="text-xs text-[#A3A3A3]">Pedidos cancelados</p>
          <p className="mt-1 font-display text-2xl text-rose-300">
            {s?.cancelledOrdersCount ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-[#A3A3A3]">
            Importe excluido: {s ? formatMxn(s.cancelledTotalCents) : '—'}
          </p>
        </div>
      </div>

      {/* Gráficas de barras simples */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-5 space-y-4">
          <h2 className="flex items-center gap-2 font-display text-xl text-[#F5EFE3]">
            <BarChart3 className="h-4 w-4 text-[#C6A66B]" />
            Ventas por categoría
          </h2>
          {!data?.byCategory.length ? (
            <p className="py-6 text-xs text-[#A3A3A3]">Sin datos en este periodo.</p>
          ) : (
            <div className="space-y-3">
              {data.byCategory.map((cat) => (
                <div key={cat.categoryName} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#F5EFE3]">{cat.categoryName}</span>
                    <span className="text-[#DFC592]">
                      {formatMxn(cat.revenueCents)} ({cat.units} u.)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C6A66B]"
                      style={{ width: `${Math.max(4, (cat.revenueCents / maxCatRevenue) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-5 space-y-4">
          <h2 className="font-display text-xl text-[#F5EFE3]">Top productos solicitados</h2>
          {!data?.byProduct.length ? (
            <p className="py-6 text-xs text-[#A3A3A3]">Sin datos en este periodo.</p>
          ) : (
            <div className="space-y-3">
              {data.byProduct.slice(0, 8).map((p) => (
                <div key={p.productName} className="space-y-1 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="truncate text-[#F5EFE3]">{p.productName}</span>
                    <span className="shrink-0 text-[#DFC592]">
                      {formatMxn(p.revenueCents)} ({p.units} u.)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-400/80"
                      style={{ width: `${Math.max(4, (p.revenueCents / maxProdRevenue) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tablas de detalle: por estado + por día + inventario */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-5 space-y-3">
          <h2 className="font-display text-xl text-[#F5EFE3]">Pedidos por estado</h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[#A3A3A3]">
                <th className="py-2">Estado</th>
                <th className="py-2 text-center">Pedidos</th>
                <th className="py-2 text-right">Importe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {data?.byStatus.map((row) => (
                <tr key={row.status}>
                  <td className="py-2 text-[#F5EFE3]">{row.status}</td>
                  <td className="py-2 text-center text-[#D6CFC2]">{row.count}</td>
                  <td className="py-2 text-right font-semibold text-[#DFC592]">
                    {formatMxn(row.totalCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-5 space-y-3">
          <h2 className="font-display text-xl text-[#F5EFE3]">Disponibilidad de catálogo</h2>
          <p className="text-xs text-[#A3A3A3]">
            Variantes activas disponibles:{' '}
            <strong className="text-emerald-300">
              {data?.inventorySummary.availableVariants ?? 0}
            </strong>{' '}
            de{' '}
            <strong className="text-[#F5EFE3]">
              {data?.inventorySummary.totalActiveVariants ?? 0}
            </strong>
          </p>
          {data && data.inventorySummary.outOfStockVariants.length > 0 ? (
            <ul className="space-y-1.5 text-xs">
              {data.inventorySummary.outOfStockVariants.slice(0, 8).map((v) => (
                <li
                  key={v.sku}
                  className="flex items-center justify-between rounded-lg bg-[#121212] px-3 py-1.5"
                >
                  <span className="text-[#F5EFE3]">
                    {v.productName} · <span className="text-[#A3A3A3]">{v.label}</span>
                  </span>
                  <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-200">
                    {v.availabilityStatus}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-emerald-300/90">
              Todas las variantes activas se encuentran disponibles.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
