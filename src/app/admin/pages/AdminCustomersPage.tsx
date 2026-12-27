import { useCallback, useEffect, useState } from 'react'
import {
  Download,
  Eye,
  Save,
  Search,
  ShieldAlert,
  UserCheck,
  X,
} from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'
import {
  adminApi,
  formatDateMx,
  formatMxn,
  ORDER_STATUS_BADGE,
  type AdminCustomer,
  type AdminOrderSummary,
} from '../adminApi'

export function AdminCustomersPage() {
  const { token, isAdmin } = useAdminAuth()
  const [customers, setCustomers] = useState<AdminCustomer[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const [selected, setSelected] = useState<{
    customer: AdminCustomer
    orders: AdminOrderSummary[]
    consents: Array<{ id: string; version: string; type: string; given: boolean; created: string }>
  } | null>(null)
  const [adminNotes, setAdminNotes] = useState('')
  const [marketingConsent, setMarketingConsent] = useState(false)
  const [arcoNotes, setArcoNotes] = useState('')
  const [rectifyName, setRectifyName] = useState('')
  const [rectifyEmail, setRectifyEmail] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const res = await adminApi.getCustomers(token, q.trim() || undefined)
      setCustomers(res.customers)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando directorio de clientes.')
    } finally {
      setLoading(false)
    }
  }, [token, q])

  useEffect(() => {
    void load()
  }, [load])

  const openCustomer = async (id: string) => {
    if (!token) return
    setError(null)
    try {
      const res = await adminApi.getCustomerDetail(token, id)
      setSelected(res)
      setAdminNotes(res.customer.adminNotes)
      setMarketingConsent(res.customer.marketingConsent)
      setRectifyName(res.customer.fullName)
      setRectifyEmail(res.customer.email)
      setArcoNotes('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el detalle del cliente.')
    }
  }

  const handleSaveNotes = async () => {
    if (!token || !selected) return
    setSaving(true)
    try {
      await adminApi.updateCustomer(token, selected.customer.id, {
        adminNotes,
        marketingConsent,
      })
      setFeedback('Notas y preferencias del cliente actualizadas.')
      await Promise.all([openCustomer(selected.customer.id), load()])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error guardando cambios.')
    } finally {
      setSaving(false)
    }
  }

  const handleArcoAccess = async () => {
    if (!token || !selected) return
    setSaving(true)
    try {
      const data = await adminApi.runCustomerArco(token, selected.customer.id, {
        action: 'access',
        notes: arcoNotes.trim() || 'Solicitud ARCO de Acceso',
      })
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `arco-acceso-${selected.customer.id}.json`
      a.click()
      URL.revokeObjectURL(url)
      setFeedback('Expediente ARCO (Acceso) exportado en JSON y registrado en bitácora.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error en exportación ARCO.')
    } finally {
      setSaving(false)
    }
  }

  const handleArcoRectify = async () => {
    if (!token || !selected) return
    setSaving(true)
    try {
      await adminApi.runCustomerArco(token, selected.customer.id, {
        action: 'rectify',
        fullName: rectifyName.trim(),
        email: rectifyEmail.trim(),
        marketingConsent,
        notes: arcoNotes.trim() || 'Solicitud ARCO de Rectificación',
      })
      setFeedback('Datos rectificados y auditados (ARCO).')
      await Promise.all([openCustomer(selected.customer.id), load()])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error aplicando rectificación ARCO.')
    } finally {
      setSaving(false)
    }
  }

  const handleArcoAnonymize = async () => {
    if (!token || !selected) return
    const ok = window.confirm(
      `¿Confirmas ANONIMIZAR los datos personales de ${selected.customer.fullName}? Esta acción conserva el importe contable de sus pedidos pero elimina nombre, celular y correo de forma irreversible.`
    )
    if (!ok) return
    setSaving(true)
    try {
      await adminApi.runCustomerArco(token, selected.customer.id, {
        action: 'anonymize',
        notes: arcoNotes.trim() || 'Solicitud ARCO de Cancelación/Oposición',
      })
      setFeedback('Cliente anonimizado correctamente conforme a solicitud ARCO.')
      await Promise.all([openCustomer(selected.customer.id), load()])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error aplicando anonimización ARCO.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
          Directorio privado y derechos ARCO (LFPDPPP)
        </p>
        <h1 className="mt-1 font-display text-3xl text-[#F5EFE3]">Clientes</h1>
      </div>

      {feedback && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Cerrar">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#A3A3A3]" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar por nombre, celular o correo..."
          className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#1A1A1A] py-2 pl-9 pr-3 text-xs text-[#F5EFE3]"
        />
      </div>

      <div className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#C6A66B]/15 bg-[#141414] text-[11px] uppercase tracking-wider text-[#A3A3A3]">
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Celular</th>
                <th className="px-4 py-3">Correo</th>
                <th className="px-4 py-3 text-center">Pedidos</th>
                <th className="px-4 py-3 text-right">Entregado</th>
                <th className="px-4 py-3">Promos</th>
                <th className="px-4 py-3">ARCO</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {!customers.length ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[#A3A3A3]">
                    {loading ? 'Cargando clientes...' : 'Sin clientes registrados aún.'}
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-medium text-[#F5EFE3]">
                      {c.fullName}
                      {c.ordersCount > 1 && (
                        <span className="ml-2 rounded-full border border-[#C6A66B]/40 bg-[#C6A66B]/15 px-1.5 py-0.5 text-[9px] text-[#DFC592]">
                          Recurrente
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[#D6CFC2] whitespace-nowrap">
                      {c.phoneFormatted || c.phoneNormalized}
                    </td>
                    <td className="px-4 py-3 text-[#A3A3A3]">{c.email || '—'}</td>
                    <td className="px-4 py-3 text-center text-[#F5EFE3]">
                      {c.ordersCount}{' '}
                      <span className="text-[10px] text-emerald-300">
                        ({c.deliveredOrdersCount} ent.)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[#DFC592]">
                      {formatMxn(c.deliveredAmountCents)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] ${
                          c.marketingConsent
                            ? 'bg-emerald-500/15 text-emerald-200'
                            : 'bg-white/5 text-[#A3A3A3]'
                        }`}
                      >
                        {c.marketingConsent ? 'Autorizado' : 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#A3A3A3]">{c.arcoStatus}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => void openCustomer(c.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#C6A66B]/30 px-2.5 py-1 text-[11px] text-[#DFC592] hover:bg-[#C6A66B]/15"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Ver ficha
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal ficha de cliente + ARCO */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-start justify-end bg-black/75 backdrop-blur-xs">
          <div className="h-full w-full max-w-2xl overflow-y-auto border-l border-[#C6A66B]/25 bg-[#141414] p-6 space-y-6">
            <div className="flex items-start justify-between border-b border-[#C6A66B]/15 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66B]">
                  Ficha de cliente
                </p>
                <h2 className="mt-0.5 font-display text-2xl text-[#F5EFE3]">
                  {selected.customer.fullName}
                </h2>
                <p className="text-xs text-[#A3A3A3]">
                  {selected.customer.phoneFormatted || selected.customer.phoneNormalized}{' '}
                  {selected.customer.email ? `· ${selected.customer.email}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Cerrar ficha"
                className="rounded-lg p-1.5 text-[#A3A3A3] hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Notas administrativas */}
            <section className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C6A66B]">
                Notas internas y consentimiento
              </h3>
              <label className="flex items-center gap-2 text-xs text-[#F5EFE3]">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                />
                Autoriza recibir comunicaciones promocionales
              </label>
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Preferencias de entrega, observaciones internas..."
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
              />
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveNotes()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A66B] px-3.5 py-2 text-xs font-semibold text-[#101010] hover:bg-[#DFC592]"
              >
                <Save className="h-3.5 w-3.5" />
                Guardar notas
              </button>
            </section>

            {/* Módulo ARCO (solo Administrador) */}
            {isAdmin && (
              <section className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-200">
                  <ShieldAlert className="h-4 w-4" />
                  Atención de Derechos ARCO (LFPDPPP · Solo Administrador)
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={rectifyName}
                    onChange={(e) => setRectifyName(e.target.value)}
                    placeholder="Nombre rectificado"
                    className="rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-1.5 text-xs text-[#F5EFE3]"
                  />
                  <input
                    type="email"
                    value={rectifyEmail}
                    onChange={(e) => setRectifyEmail(e.target.value)}
                    placeholder="Correo rectificado"
                    className="rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-1.5 text-xs text-[#F5EFE3]"
                  />
                </div>
                <input
                  type="text"
                  value={arcoNotes}
                  onChange={(e) => setArcoNotes(e.target.value)}
                  placeholder="Folio o referencia de la solicitud ARCO del titular..."
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-1.5 text-xs text-[#F5EFE3]"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleArcoAccess()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/40 bg-[#1A1A1A] px-3 py-1.5 text-xs text-[#DFC592] hover:bg-[#C6A66B]/15"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Acceso (Exportar JSON)
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleArcoRectify()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs text-sky-200 hover:bg-sky-500/25"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Rectificar datos
                  </button>
                  <button
                    type="button"
                    disabled={saving || selected.customer.arcoStatus === 'anonymized'}
                    onClick={() => void handleArcoAnonymize()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs text-rose-200 hover:bg-rose-500/25 disabled:opacity-40"
                  >
                    Cancelación (Anonimizar)
                  </button>
                </div>
              </section>
            )}

            {/* Historial de pedidos del cliente */}
            <section className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C6A66B]">
                Historial de pedidos ({selected.orders.length})
              </h3>
              {!selected.orders.length ? (
                <p className="text-xs text-[#A3A3A3]">Sin pedidos asociados.</p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {selected.orders.map((o) => (
                    <li
                      key={o.id}
                      className="flex items-center justify-between rounded-lg bg-[#121212] px-3 py-2"
                    >
                      <div>
                        <p className="font-mono font-semibold text-[#C6A66B]">{o.orderNumber}</p>
                        <p className="text-[11px] text-[#A3A3A3]">{formatDateMx(o.created)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-[#F5EFE3]">{formatMxn(o.totalCents)}</p>
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[10px] ${
                            ORDER_STATUS_BADGE[o.orderStatus] || ''
                          }`}
                        >
                          {o.orderStatus}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  )
}
