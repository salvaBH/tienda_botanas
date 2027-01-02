import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Store,
  User,
  X,
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useStoreSettings } from '../context/StoreSettingsContext'
import {
  formatMxnFromCents,
  normalizeMexicanPhone,
  validateOptionalEmail,
} from '../utils/format'
import {
  generateIdempotencyKey,
  submitOrderToServer,
  type PriceChangeNotice,
  type UnavailableItemNotice,
} from '../services/apiClient'
import type { OrderCaptureMode } from '../types/store'

interface FormErrors {
  customerName?: string
  customerPhone?: string
  customerEmail?: string
  sellerName?: string
  privacyAccepted?: string
}

export function OrderPage() {
  const storeSettings = useStoreSettings()
  const {
    items,
    subtotalCents,
    discountCents,
    estimatedTotalCents,
    clearCart,
    setLastOrderPreview,
    refreshCatalog,
  } = useCart()
  const navigate = useNavigate()

  const [captureMode, setCaptureMode] = useState<OrderCaptureMode>('cliente')
  const [sellerName, setSellerName] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerNotes, setCustomerNotes] = useState('')
  const [privacyAccepted, setPrivacyAccepted] = useState(false)
  const [marketingConsent, setMarketingConsent] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [priceChanges, setPriceChanges] = useState<PriceChangeNotice[] | null>(null)
  const [unavailableItems, setUnavailableItems] = useState<
    UnavailableItemNotice[] | null
  >(null)
  const [submitting, setSubmitting] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)

  // Firma estable del carrito para conservar la misma llave de idempotencia ante doble clic o reintentos
  const cartFingerprint = useMemo(
    () =>
      items
        .map((i) => `${i.variant.sku}:${i.quantity}:${i.variant.priceCents}`)
        .sort()
        .join('|'),
    [items]
  )
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey())
  const lastFingerprintRef = useRef<string>(cartFingerprint)

  useEffect(() => {
    if (lastFingerprintRef.current !== cartFingerprint) {
      idempotencyKeyRef.current = generateIdempotencyKey()
      lastFingerprintRef.current = cartFingerprint
      setPriceChanges(null)
      setUnavailableItems(null)
      setServerError(null)
      setShowConfirmModal(false)
    }
  }, [cartFingerprint])

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[#C6A66B]">
          Registro de pedido
        </p>
        <h1 className="mt-2 font-display text-3xl text-[#F5EFE3]">
          Tu carrito está vacío
        </h1>
        <p className="mt-3 text-sm text-[#A3A3A3]">
          Agrega al menos un producto del catálogo antes de registrar un pedido.
        </p>
        <Link
          to="/catalogo"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#C6A66B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#101010] hover:bg-[#DFC592]"
        >
          <ArrowLeft className="h-4 w-4" />
          Ir al catálogo
        </Link>
      </div>
    )
  }

  const validateForm = () => {
    const nextErrors: FormErrors = {}
    const cleanName = customerName.trim()
    if (!cleanName) {
      nextErrors.customerName = 'Ingresa el nombre del cliente.'
    } else if (cleanName.length > 120) {
      nextErrors.customerName = 'El nombre no debe exceder 120 caracteres.'
    }

    if (captureMode === 'vendedor' && sellerName.trim().length > 100) {
      nextErrors.sellerName =
        'El nombre del vendedor no debe exceder 100 caracteres.'
    }

    const trimmedPhone = customerPhone.trim()
    const trimmedEmail = customerEmail.trim()
    let normalizedPhone = ''

    if (trimmedPhone) {
      const phoneResult = normalizeMexicanPhone(trimmedPhone)
      if (!phoneResult.valid) {
        nextErrors.customerPhone = phoneResult.error
      } else {
        normalizedPhone = phoneResult.normalized
      }
    }

    const emailResult = validateOptionalEmail(trimmedEmail)
    if (!emailResult.valid) {
      nextErrors.customerEmail = emailResult.error
    }

    if (!trimmedPhone && !trimmedEmail) {
      nextErrors.customerPhone =
        'Ingresa tu número celular (10 dígitos) o un correo electrónico para confirmar tu pedido.'
    }

    if (!privacyAccepted) {
      nextErrors.privacyAccepted =
        'Necesitamos tu consentimiento del aviso de privacidad para continuar.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return null
    }

    return {
      cleanName,
      normalizedPhone,
      cleanedEmail: emailResult.cleaned,
    }
  }

  const executeOrderSubmit = async (acceptPriceChanges = false) => {
    if (submitting) return

    const validated = validateForm()
    if (!validated) {
      setShowConfirmModal(false)
      return
    }

    setSubmitting(true)
    setServerError(null)
    if (acceptPriceChanges) {
      setPriceChanges(null)
    }

    const result = await submitOrderToServer({
      captureMode,
      sellerName:
        captureMode === 'vendedor' && sellerName.trim()
          ? sellerName.trim()
          : undefined,
      customerName: validated.cleanName,
      customerPhone: validated.normalizedPhone || undefined,
      customerEmail: validated.cleanedEmail || undefined,
      customerNotes: customerNotes.trim() || undefined,
      confirmedByCustomer: true,
      privacyAccepted: true,
      marketingConsent,
      acceptPriceChanges,
      idempotencyKey: idempotencyKeyRef.current,
      items: items.map(({ variant, quantity }) => ({
        variantId: variant.id,
        sku: variant.sku,
        quantity,
        expectedUnitPriceCents: variant.priceCents,
      })),
    })

    setSubmitting(false)

    if (result.ok) {
      setShowConfirmModal(false)
      setLastOrderPreview(result.order)
      clearCart()
      navigate('/confirmacion', { replace: true })
      return
    }

    setShowConfirmModal(false)

    if (result.code === 'VALIDATION_ERROR' && result.fieldErrors) {
      setErrors((prev) => ({ ...prev, ...result.fieldErrors }))
      setServerError(result.message)
      return
    }

    if (result.code === 'PRICE_CHANGED') {
      setPriceChanges(result.priceChanges || [])
      setServerError(result.message)
      void refreshCatalog()
      return
    }

    if (result.code === 'PRODUCT_UNAVAILABLE') {
      setUnavailableItems(result.unavailableItems || [])
      setServerError(result.message)
      void refreshCatalog()
      return
    }

    setServerError(result.message)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setServerError(null)
    const validated = validateForm()
    if (!validated) return
    setShowConfirmModal(true)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#C6A66B]/20 pb-6">
        <Link
          to="/carrito"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.15em] text-[#C6A66B] hover:text-[#DFC592] mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al carrito
        </Link>
        <h1 className="font-display text-3xl sm:text-4xl text-[#F5EFE3]">
          Registro de pedido
        </h1>
        <p className="mt-2 text-sm text-[#A3A3A3]">
          Sin cuentas ni pasarela de pagos. Captura los datos básicos de contacto para registrar tu pedido y recibir tu folio oficial.
        </p>
      </div>

      {/* Alertas de servidor / disponibilidad / cambio de precio */}
      {serverError && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-amber-500/45 bg-amber-500/10 p-4 text-xs sm:text-sm text-amber-100 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-5 w-5 text-amber-300 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{serverError}</p>
          </div>

          {unavailableItems && unavailableItems.length > 0 && (
            <ul className="list-disc pl-7 space-y-1 text-xs text-amber-200">
              {unavailableItems.map((u) => (
                <li key={u.sku}>
                  <strong>{u.productName || u.sku}</strong>
                  {u.presentation ? ` (${u.presentation})` : ''}: {u.reason}
                </li>
              ))}
            </ul>
          )}

          {priceChanges && priceChanges.length > 0 && (
            <div className="space-y-3 pt-1">
              <ul className="list-disc pl-7 space-y-1 text-xs text-amber-200">
                {priceChanges.map((pc) => (
                  <li key={pc.sku}>
                    <strong>{pc.productName}</strong> ({pc.presentation}):{' '}
                    <span className="line-through opacity-75">
                      {formatMxnFromCents(pc.previousPriceCents)}
                    </span>{' '}
                    →{' '}
                    <strong className="text-[#C6A66B]">
                      {formatMxnFromCents(pc.currentPriceCents)}
                    </strong>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void executeOrderSubmit(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#C6A66B] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#101010] hover:bg-[#DFC592]"
              >
                Aceptar precios actualizados y confirmar pedido
              </button>
            </div>
          )}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Formulario */}
        <div className="lg:col-span-7 space-y-6">
          {/* Selector Cliente / Vendedor */}
          <div className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-xl text-[#F5EFE3]">
              ¿Quién realiza el pedido?
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setCaptureMode('cliente')}
                className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${
                  captureMode === 'cliente'
                    ? 'border-[#C6A66B] bg-[#C6A66B]/15 text-[#F5EFE3]'
                    : 'border-[#C6A66B]/20 bg-[#101010] text-[#A3A3A3] hover:border-[#C6A66B]/50'
                }`}
              >
                <User className="h-5 w-5 text-[#C6A66B] shrink-0" />
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE3]">
                    Cliente directo
                  </span>
                  <span className="block text-[11px] text-[#A3A3A3]">
                    Pedido personal o de regalo
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setCaptureMode('vendedor')}
                className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${
                  captureMode === 'vendedor'
                    ? 'border-[#C6A66B] bg-[#C6A66B]/15 text-[#F5EFE3]'
                    : 'border-[#C6A66B]/20 bg-[#101010] text-[#A3A3A3] hover:border-[#C6A66B]/50'
                }`}
              >
                <Store className="h-5 w-5 text-[#C6A66B] shrink-0" />
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE3]">
                    Vendedor
                  </span>
                  <span className="block text-[11px] text-[#A3A3A3]">
                    Captura de pedido para un cliente
                  </span>
                </div>
              </button>
            </div>

            {captureMode === 'vendedor' && (
              <div className="pt-2">
                <label
                  htmlFor="seller-name"
                  className="block text-xs uppercase tracking-[0.14em] text-[#C6A66B] mb-1.5"
                >
                  Nombre del vendedor (opcional)
                </label>
                <input
                  id="seller-name"
                  type="text"
                  maxLength={100}
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  placeholder="Ej. Salvador / Equipo de ventas"
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-4 py-2.5 text-sm text-[#F5EFE3] placeholder:text-[#A3A3A3]/70 focus:border-[#C6A66B] focus:outline-none"
                />
                {errors.sellerName && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.sellerName}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Datos del cliente */}
          <div className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl text-[#F5EFE3]">
                Datos de contacto del cliente
              </h2>
              <p className="mt-1 text-xs text-[#A3A3A3]">
                Captura tu celular y/o correo electrónico (al menos uno es obligatorio para confirmar y enviarte el folio). No pedimos dirección ni información bancaria.
              </p>
            </div>

            {/* Nombre obligatorio */}
            <div>
              <label
                htmlFor="customer-name"
                className="block text-xs uppercase tracking-[0.14em] text-[#F5EFE3] mb-1.5"
              >
                Nombre completo <span className="text-[#C6A66B]">*</span>
              </label>
              <input
                id="customer-name"
                type="text"
                required
                maxLength={120}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ej. Ana María López"
                className={`w-full rounded-lg border bg-[#101010] px-4 py-3 text-sm text-[#F5EFE3] placeholder:text-[#A3A3A3]/60 focus:outline-none ${
                  errors.customerName
                    ? 'border-red-400 focus:border-red-400'
                    : 'border-[#C6A66B]/25 focus:border-[#C6A66B]'
                }`}
              />
              {errors.customerName && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.customerName}
                </p>
              )}
            </div>

            {/* Celular (obligatorio si no hay correo) */}
            <div>
              <label
                htmlFor="customer-phone"
                className="block text-xs uppercase tracking-[0.14em] text-[#F5EFE3] mb-1.5"
              >
                Número celular (10 dígitos México){' '}
                <span className="text-[#A3A3A3] lowercase">(o correo electrónico)</span>
              </label>
              <input
                id="customer-phone"
                type="tel"
                maxLength={20}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Ej. 55 1234 5678 o +52 55 1234 5678"
                className={`w-full rounded-lg border bg-[#101010] px-4 py-3 text-sm text-[#F5EFE3] placeholder:text-[#A3A3A3]/60 focus:outline-none ${
                  errors.customerPhone
                    ? 'border-red-400 focus:border-red-400'
                    : 'border-[#C6A66B]/25 focus:border-[#C6A66B]'
                }`}
              />
              {errors.customerPhone && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.customerPhone}
                </p>
              )}
            </div>

            {/* Correo (obligatorio si no hay celular) */}
            <div>
              <label
                htmlFor="customer-email"
                className="block text-xs uppercase tracking-[0.14em] text-[#F5EFE3] mb-1.5"
              >
                Correo electrónico{' '}
                <span className="text-[#A3A3A3] lowercase">(o celular)</span>
              </label>
              <input
                id="customer-email"
                type="email"
                maxLength={160}
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="Ej. cliente@correo.com"
                className={`w-full rounded-lg border bg-[#101010] px-4 py-3 text-sm text-[#F5EFE3] placeholder:text-[#A3A3A3]/60 focus:outline-none ${
                  errors.customerEmail
                    ? 'border-red-400 focus:border-red-400'
                    : 'border-[#C6A66B]/25 focus:border-[#C6A66B]'
                }`}
              />
              {errors.customerEmail && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.customerEmail}
                </p>
              )}
            </div>

            {/* Comentarios opcionales */}
            <div>
              <label
                htmlFor="customer-notes"
                className="block text-xs uppercase tracking-[0.14em] text-[#F5EFE3] mb-1.5"
              >
                Comentarios del pedido <span className="text-[#A3A3A3] lowercase">(opcional)</span>
              </label>
              <textarea
                id="customer-notes"
                rows={3}
                maxLength={500}
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="Horario preferido de contacto, notas de regalo o indicaciones especiales..."
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-4 py-3 text-sm text-[#F5EFE3] placeholder:text-[#A3A3A3]/60 focus:border-[#C6A66B] focus:outline-none"
              />
            </div>
          </div>

          {/* Modalidad de entrega y consentimientos */}
          <div className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl text-[#F5EFE3]">
                Modalidad de entrega
              </h2>
              <div className="mt-3 rounded-lg border border-[#C6A66B]/35 bg-[#101010] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C6A66B]">
                  {storeSettings.deliveryDefaultMethod}
                </p>
                <p className="mt-1.5 text-xs text-[#A3A3A3] leading-relaxed">
                  {storeSettings.deliveryConfirmationMessage}
                </p>
              </div>
            </div>

            <div className="space-y-3 border-t border-[#C6A66B]/15 pt-4">
              <label className="flex items-start gap-3 text-xs text-[#F5EFE3] cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#C6A66B]/50 bg-[#101010] accent-[#C6A66B]"
                />
                <span className="leading-relaxed">
                  He leído y acepto el tratamiento de mis datos personales conforme al{' '}
                  <Link
                    to="/aviso-privacidad"
                    target="_blank"
                    className="text-[#C6A66B] underline underline-offset-2"
                  >
                    Aviso de privacidad
                  </Link>{' '}
                  <span className="text-[#C6A66B]">*</span>
                </span>
              </label>
              {errors.privacyAccepted && (
                <p className="flex items-center gap-1 text-xs text-red-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.privacyAccepted}
                </p>
              )}

              <label className="flex items-start gap-3 text-xs text-[#A3A3A3] cursor-pointer">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#C6A66B]/50 bg-[#101010] accent-[#C6A66B]"
                />
                <span className="leading-relaxed">
                  Deseo recibir novedades y comunicaciones promocionales de Mexicanitos de Autor (opcional).
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Resumen final y botón confirmar */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#C6A66B]/30 bg-[#1A1A1A] p-6 space-y-5">
            <h2 className="font-display text-2xl text-[#F5EFE3]">
              Resumen antes de confirmar
            </h2>

            <ul className="divide-y divide-[#C6A66B]/15 max-h-72 overflow-y-auto pr-1">
              {items.map(({ product, variant, quantity, lineTotalCents }) => (
                <li
                  key={`${product.id}-${variant.id}`}
                  className="py-3 flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-medium text-[#F5EFE3]">{product.name}</p>
                    <p className="text-[#C6A66B] mt-0.5">{variant.label}</p>
                    <p className="text-[#A3A3A3] mt-0.5">
                      {quantity} × {formatMxnFromCents(variant.priceCents)}
                    </p>
                  </div>
                  <span className="font-semibold text-[#F5EFE3] shrink-0">
                    {formatMxnFromCents(lineTotalCents)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2 border-y border-[#C6A66B]/15 py-4 text-sm">
              <div className="flex justify-between text-[#A3A3A3]">
                <span>Subtotal</span>
                <span className="text-[#F5EFE3]">
                  {formatMxnFromCents(subtotalCents)} MXN
                </span>
              </div>
              <div className="flex justify-between text-[#A3A3A3]">
                <span>Descuentos</span>
                <span className="text-[#F5EFE3]">
                  {formatMxnFromCents(discountCents)} MXN
                </span>
              </div>
              <div className="flex justify-between text-[#A3A3A3]">
                <span>Entrega</span>
                <span className="text-[#C6A66B]">
                  {storeSettings.deliveryDefaultMethod}
                </span>
              </div>
              <div className="flex items-baseline justify-between pt-2 text-base font-semibold text-[#F5EFE3]">
                <span>Importe estimado</span>
                <span className="text-xl text-[#C6A66B]">
                  {formatMxnFromCents(estimatedTotalCents)} MXN
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#C6A66B] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#101010] hover:bg-[#DFC592] disabled:opacity-60 transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Validando y registrando pedido...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Confirmar mi pedido
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[#A3A3A3]">
              <ShieldCheck className="h-4 w-4 text-[#C6A66B]" />
              <span>Sin pagos electrónicos ni solicitud de tarjetas.</span>
            </div>
          </div>
        </aside>
      </form>

      {/* Modal de confirmación explícita antes de grabar el pedido */}
      {showConfirmModal && (
        <div
          id="order-confirm-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-confirm-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#C6A66B]/40 bg-[#1A1A1A] p-6 sm:p-7 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#C6A66B]/20 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66B]">
                  Verificación final
                </p>
                <h2
                  id="order-confirm-modal-title"
                  className="mt-1 font-display text-2xl text-[#F5EFE3]"
                >
                  Confirma los detalles de tu pedido
                </h2>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirmModal(false)}
                aria-label="Cerrar confirmación"
                className="rounded-lg p-1.5 text-[#A3A3A3] hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-[#C6A66B]/20 bg-[#101010] p-4 text-xs space-y-1">
              <p className="text-[#F5EFE3]">
                <span className="text-[#A3A3A3]">Cliente:</span>{' '}
                <strong>{customerName.trim()}</strong>
              </p>
              {customerPhone.trim() && (
                <p className="text-[#F5EFE3]">
                  <span className="text-[#A3A3A3]">Celular:</span> {customerPhone.trim()}
                </p>
              )}
              {customerEmail.trim() && (
                <p className="text-[#F5EFE3]">
                  <span className="text-[#A3A3A3]">Correo:</span> {customerEmail.trim()}
                </p>
              )}
              <p className="text-[#F5EFE3]">
                <span className="text-[#A3A3A3]">Entrega:</span>{' '}
                {storeSettings.deliveryDefaultMethod}
              </p>
              <p className="text-emerald-300 pt-1">
                ✓ Aviso de privacidad aceptado.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#C6A66B]/20 bg-[#101010]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#C6A66B]/20 text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                  <tr>
                    <th className="px-3.5 py-2.5">Producto</th>
                    <th className="px-3.5 py-2.5 text-center">Cant.</th>
                    <th className="px-3.5 py-2.5 text-right">Precio</th>
                    <th className="px-3.5 py-2.5 text-right">Importe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {items.map(({ product, variant, quantity, lineTotalCents }) => (
                    <tr key={`modal-${product.id}-${variant.id}`}>
                      <td className="px-3.5 py-2.5">
                        <p className="font-medium text-[#F5EFE3]">{product.name}</p>
                        <p className="text-[11px] text-[#C6A66B]">{variant.label}</p>
                      </td>
                      <td className="px-3.5 py-2.5 text-center text-[#F5EFE3]">{quantity}</td>
                      <td className="px-3.5 py-2.5 text-right text-[#A3A3A3]">
                        {formatMxnFromCents(variant.priceCents)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-semibold text-[#F5EFE3]">
                        {formatMxnFromCents(lineTotalCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-[#C6A66B]/25">
                  <tr>
                    <td colSpan={3} className="px-3.5 py-3 text-right font-medium text-[#F5EFE3]">
                      Total del pedido
                    </td>
                    <td className="px-3.5 py-3 text-right text-base font-semibold text-[#C6A66B]">
                      {formatMxnFromCents(estimatedTotalCents)} MXN
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <p className="text-[11px] text-[#A3A3A3] leading-relaxed">
              Al confirmar, tu pedido quedará en estado <strong className="text-[#F5EFE3]">Confirmado</strong> y recibirás un enlace temporal seguro para modificarlo antes de pasar a producción.
            </p>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirmModal(false)}
                className="rounded-lg border border-[#C6A66B]/30 px-4 py-2.5 text-xs font-medium text-[#F5EFE3] hover:bg-white/5 disabled:opacity-50"
              >
                Volver a revisar
              </button>
              <button
                id="confirm-save-order-btn"
                type="button"
                disabled={submitting}
                onClick={() => void executeOrderSubmit(false)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C6A66B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#101010] hover:bg-[#DFC592] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Grabando pedido...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Sí, confirmar y grabar pedido
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
