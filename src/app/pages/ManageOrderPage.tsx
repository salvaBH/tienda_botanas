import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  Minus,
  Plus,
  Save,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react'
import {
  updateManagedOrder,
  verifyManagedOrder,
  type ManagedOrderItem,
  type ManagedOrderPayload,
} from '../services/apiClient'
import { formatMexicoDateTime, formatMxnFromCents } from '../utils/format'

export function ManageOrderPage() {
  const [searchParams] = useSearchParams()
  const [tokenInput, setTokenInput] = useState(searchParams.get('token') || '')
  const [contactInput, setContactInput] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const [order, setOrder] = useState<ManagedOrderPayload | null>(null)
  const [canEdit, setCanEdit] = useState(false)
  const [lockReason, setLockReason] = useState('')
  const [draftItems, setDraftItems] = useState<ManagedOrderItem[]>([])
  const [draftNotes, setDraftNotes] = useState('')

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setFeedback(null)
    if (!tokenInput.trim() || !contactInput.trim()) {
      setError('Ingresa tu código de acceso temporal y tu correo o últimos 4 dígitos del celular.')
      return
    }
    setVerifying(true)
    const res = await verifyManagedOrder(tokenInput.trim(), contactInput.trim())
    setVerifying(false)

    if (!res.ok) {
      setError(res.message)
      return
    }
    setOrder(res.order)
    setCanEdit(res.canEdit)
    setLockReason(res.lockReason || '')
    setDraftItems(res.order.items.map((it) => ({ ...it })))
    setDraftNotes(res.order.customerNotes || '')
  }

  const updateQty = (idx: number, delta: number) => {
    setDraftItems((prev) =>
      prev.map((it, i) => {
        if (i !== idx) return it
        const nextQty = Math.max(1, Math.min(99, it.quantity + delta))
        return {
          ...it,
          quantity: nextQty,
          lineTotalCents: it.unitPriceCents * nextQty,
        }
      })
    )
  }

  const removeItem = (idx: number) => {
    setDraftItems((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)))
  }

  const draftSubtotal = draftItems.reduce((acc, it) => acc + it.lineTotalCents, 0)

  const handleSave = async () => {
    if (!order || !canEdit || saving) return
    setSaving(true)
    setError(null)
    setFeedback(null)

    const res = await updateManagedOrder({
      token: tokenInput.trim(),
      contact: contactInput.trim(),
      customerNotes: draftNotes,
      items: draftItems.map((it) => ({
        variantId: it.variantId,
        sku: it.sku,
        quantity: it.quantity,
      })),
    })

    setSaving(false)
    if (!res.ok) {
      setError(res.message)
      if (res.code === 'ORDER_LOCKED') {
        setCanEdit(false)
        setLockReason(res.message)
      }
      return
    }

    setOrder(res.order)
    setDraftItems(res.order.items.map((it) => ({ ...it })))
    setDraftNotes(res.order.customerNotes || '')
    setFeedback(`Cambios guardados en tu pedido ${res.order.folio}.`)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#C6A66B]/20 pb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-[#C6A66B]">
          Gestión segura con token temporal
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl text-[#F5EFE3]">
          Consultar o modificar mi pedido
        </h1>
        <p className="mt-2 text-sm text-[#A3A3A3]">
          Puedes ajustar cantidades o comentarios mientras tu pedido no haya pasado a Orden de Producción PT.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs sm:text-sm text-rose-200"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs sm:text-sm text-emerald-200"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <p>{feedback}</p>
        </div>
      )}

      {!order ? (
        <form
          onSubmit={handleVerify}
          className="mt-8 rounded-2xl border border-[#C6A66B]/25 bg-[#1A1A1A] p-6 space-y-5"
        >
          <div className="flex items-center gap-2 text-xs text-[#C6A66B]">
            <ShieldCheck className="h-4 w-4" />
            <span>Verificación de identidad del comprador</span>
          </div>

          <div>
            <label
              htmlFor="manage-token"
              className="block text-xs uppercase tracking-[0.14em] text-[#F5EFE3] mb-1.5"
            >
              Token temporal del pedido *
            </label>
            <input
              id="manage-token"
              type="text"
              required
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Pega aquí el token recibido en tu confirmación"
              className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-4 py-3 font-mono text-xs text-[#F5EFE3] focus:border-[#C6A66B] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="manage-contact"
              className="block text-xs uppercase tracking-[0.14em] text-[#F5EFE3] mb-1.5"
            >
              Correo electrónico o últimos 4 dígitos de tu celular *
            </label>
            <input
              id="manage-contact"
              type="text"
              required
              value={contactInput}
              onChange={(e) => setContactInput(e.target.value)}
              placeholder="Ej. cliente@correo.com o 2211"
              className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-4 py-3 text-sm text-[#F5EFE3] focus:border-[#C6A66B] focus:outline-none"
            />
          </div>

          <button
            id="manage-verify-btn"
            type="submit"
            disabled={verifying}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#C6A66B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#101010] hover:bg-[#DFC592] disabled:opacity-50"
          >
            {verifying ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Validando enlace...
              </>
            ) : (
              'Acceder a mi pedido'
            )}
          </button>
        </form>
      ) : (
        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-[#C6A66B]/30 bg-[#1A1A1A] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C6A66B]/15 pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#C6A66B]">Folio</p>
                <p className="font-mono text-lg font-semibold text-[#F5EFE3]">{order.folio}</p>
                <p className="text-xs text-[#A3A3A3]">
                  Registrado: {formatMexicoDateTime(order.createdAtIso)}
                </p>
              </div>
              <span className="rounded-full border border-[#C6A66B]/40 bg-[#101010] px-3 py-1 text-xs font-medium text-[#C6A66B]">
                Estatus: {order.orderStatus}
              </span>
            </div>

            {!canEdit && (
              <div
                id="manage-order-locked-banner"
                className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200"
              >
                <Lock className="h-4 w-4 shrink-0 mt-0.5" />
                <p>
                  {lockReason ||
                    'Este pedido ya no puede modificarse en línea. Contáctanos por WhatsApp si necesitas apoyo.'}
                </p>
              </div>
            )}

            <div className="space-y-3">
              {draftItems.map((it, idx) => (
                <div
                  key={`${it.sku}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C6A66B]/15 bg-[#101010] p-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#F5EFE3]">{it.productName}</p>
                    <p className="text-xs text-[#C6A66B]">
                      {it.presentation} · {formatMxnFromCents(it.unitPriceCents)} c/u
                    </p>
                  </div>

                  {canEdit ? (
                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center rounded-lg border border-[#C6A66B]/25 bg-[#1A1A1A]">
                        <button
                          type="button"
                          aria-label={`Disminuir ${it.productName}`}
                          onClick={() => updateQty(idx, -1)}
                          className="px-2.5 py-1.5 text-[#F5EFE3] hover:text-[#C6A66B]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span
                          data-manage-qty={it.sku}
                          className="min-w-7 text-center text-xs font-semibold text-[#F5EFE3]"
                        >
                          {it.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Aumentar ${it.productName}`}
                          onClick={() => updateQty(idx, 1)}
                          className="px-2.5 py-1.5 text-[#F5EFE3] hover:text-[#C6A66B]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="min-w-20 text-right text-sm font-semibold text-[#DFC592]">
                        {formatMxnFromCents(it.lineTotalCents)}
                      </span>
                      {draftItems.length > 1 && (
                        <button
                          type="button"
                          aria-label={`Quitar ${it.productName}`}
                          onClick={() => removeItem(idx)}
                          className="p-1 text-[#A3A3A3] hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="text-right text-xs text-[#F5EFE3]">
                      <span>{it.quantity} × {formatMxnFromCents(it.unitPriceCents)}</span>
                      <p className="font-semibold text-[#DFC592]">
                        {formatMxnFromCents(it.lineTotalCents)}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div>
              <label
                htmlFor="manage-notes"
                className="block text-xs uppercase tracking-[0.14em] text-[#A3A3A3] mb-1.5"
              >
                Comentarios del pedido
              </label>
              <textarea
                id="manage-notes"
                rows={2}
                maxLength={500}
                disabled={!canEdit}
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3] disabled:opacity-60"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#C6A66B]/15 pt-4">
              <div>
                <p className="text-xs text-[#A3A3A3]">Total actualizado</p>
                <p className="text-2xl font-semibold text-[#C6A66B]">
                  {formatMxnFromCents(draftSubtotal)} MXN
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/catalogo"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#C6A66B]/30 px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#F5EFE3] hover:border-[#C6A66B]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Ir al catálogo
                </Link>
                {canEdit && (
                  <button
                    id="manage-save-btn"
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSave()}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#C6A66B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#101010] hover:bg-[#DFC592] disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Guardar cambios
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
