import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  Info,
  Mail,
  MessageCircle,
  Printer,
  ShoppingBag,
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useStoreSettings } from '../context/StoreSettingsContext'
import {
  buildOrderSummaryText,
  formatMexicoDateTime,
  formatMxnFromCents,
} from '../utils/format'
import { BrandLogo } from '../components/BrandLogo'

export function ConfirmationPage() {
  const storeSettings = useStoreSettings()
  const { lastOrderPreview, showToast } = useCart()
  const [copied, setCopied] = useState(false)
  const [copiedManageLink, setCopiedManageLink] = useState(false)

  if (!lastOrderPreview) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[#C6A66B]">
          Confirmación de pedido
        </p>
        <h1 className="mt-2 font-display text-3xl text-[#F5EFE3]">
          No hay un pedido reciente en esta sesión
        </h1>
        <p className="mt-3 text-sm text-[#A3A3A3]">
          Por privacidad, los pedidos confirmados no se muestran públicamente por enlace directo. Puedes iniciar una nueva selección en el catálogo.
        </p>
        <Link
          to="/catalogo"
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#C6A66B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#101010] hover:bg-[#DFC592]"
        >
          <ShoppingBag className="h-4 w-4" />
          Explorar catálogo
        </Link>
      </div>
    )
  }

  const summaryText = buildOrderSummaryText(lastOrderPreview)
  const manageOrderPath = lastOrderPreview.editToken
    ? `/mi-pedido?token=${encodeURIComponent(lastOrderPreview.editToken)}`
    : null

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText)
      setCopied(true)
      showToast('Resumen del pedido copiado al portapapeles.')
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      showToast('No fue posible copiar automáticamente. Puedes imprimir o seleccionar el resumen.')
    }
  }

  const handleCopyManageLink = async () => {
    if (!manageOrderPath) return
    const fullUrl = `${window.location.origin}${manageOrderPath}`
    try {
      await navigator.clipboard.writeText(fullUrl)
      setCopiedManageLink(true)
      showToast('Enlace temporal de modificación copiado al portapapeles.')
      window.setTimeout(() => setCopiedManageLink(false), 2500)
    } catch {
      showToast('No fue posible copiar el enlace automáticamente.')
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const whatsappHref =
    storeSettings.phoneValidatedForWhatsApp && storeSettings.whatsappNumberE164
      ? `https://wa.me/${storeSettings.whatsappNumberE164}?text=${encodeURIComponent(summaryText)}`
      : null

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="print-card rounded-2xl border border-[#C6A66B]/35 bg-[#1A1A1A] p-6 sm:p-10 shadow-2xl">
        {/* Encabezado */}
        <div className="flex flex-col items-center text-center border-b border-[#C6A66B]/20 pb-8">
          <BrandLogo size="md" />
          <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A66B] bg-[#C6A66B]/15 text-[#C6A66B]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-display text-3xl sm:text-4xl text-[#F5EFE3]">
            ¡Gracias por elegir Mexicanitos!
          </h1>
          <p className="mt-2 max-w-lg text-sm text-[#A3A3A3] leading-relaxed">
            Hemos recibido tu pedido. Nuestro equipo se pondrá en contacto contigo para confirmar los detalles.
          </p>

          <div className="mt-5 inline-flex flex-col items-center rounded-xl border border-[#C6A66B]/40 bg-[#101010] px-6 py-3">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#A3A3A3]">
              Folio del pedido
            </span>
            <span className="mt-1 font-mono text-lg font-semibold tracking-wider text-[#C6A66B]">
              {lastOrderPreview.folio}
            </span>
          </div>
        </div>

        {/* Aviso Fase 1 */}
        {lastOrderPreview.isPhase1Preview && (
          <div className="no-print mt-6 flex items-start gap-3 rounded-xl border border-[#C6A66B]/30 bg-[#101010] p-4 text-xs text-[#F5EFE3]/90">
            <Info className="h-4 w-4 text-[#C6A66B] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Vista previa de Fase 1:</strong> este folio es una simulación navegable en tu dispositivo. En la <strong>Fase 2</strong> cada pedido se registrará automáticamente en la base de datos de Mexicanitos con folio consecutivo de servidor.
            </p>
          </div>
        )}

        {/* Aviso de notificación por correo */}
        {lastOrderPreview.customerEmail && lastOrderPreview.emailNotificationStatus && (
          <div
            id="confirmation-email-status"
            className="no-print mt-6 flex items-start gap-3 rounded-xl border border-[#C6A66B]/25 bg-[#101010] p-4 text-xs text-[#D6CFC2]"
          >
            <Mail className="h-4 w-4 text-[#C6A66B] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {lastOrderPreview.emailNotificationStatus === 'sent' && (
                <>
                  Enviamos el resumen de confirmación a{' '}
                  <strong className="text-[#F5EFE3]">{lastOrderPreview.customerEmail}</strong>.
                </>
              )}
              {lastOrderPreview.emailNotificationStatus === 'skipped' && (
                <>
                  Tu pedido quedó registrado con el correo{' '}
                  <strong className="text-[#F5EFE3]">{lastOrderPreview.customerEmail}</strong>. Puedes conservar o imprimir este resumen (envío automático SMTP pendiente de configuración).
                </>
              )}
              {lastOrderPreview.emailNotificationStatus === 'failed' && (
                <>
                  Tu pedido quedó registrado correctamente, aunque no pudimos entregar el correo a{' '}
                  <strong className="text-[#F5EFE3]">{lastOrderPreview.customerEmail}</strong> en este momento. Guarda tu folio o copia el resumen.
                </>
              )}
            </p>
          </div>
        )}

        {/* Enlace temporal para modificar pedido */}
        {manageOrderPath && (
          <div
            id="confirmation-manage-card"
            className="no-print mt-5 rounded-xl border border-[#C6A66B]/35 bg-[#C6A66B]/10 p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C6A66B]">
                ¿Necesitas ajustar tu pedido?
              </p>
              <p className="text-xs text-[#D6CFC2] leading-relaxed">
                Usa tu enlace temporal seguro para modificar cantidades o notas antes de que pase a{' '}
                <strong className="text-[#F5EFE3]">Orden Producción PT</strong> (vigencia 7 días).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                id="confirmation-manage-order-link"
                to={manageOrderPath}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A66B] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#101010] hover:bg-[#DFC592] transition-colors"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Modificar mi pedido
              </Link>
              <button
                id="copy-manage-link-btn"
                type="button"
                onClick={handleCopyManageLink}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/40 bg-[#101010] px-3.5 py-2.5 text-xs font-medium text-[#F5EFE3] hover:border-[#C6A66B]"
              >
                {copiedManageLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedManageLink ? 'Enlace copiado' : 'Copiar enlace'}
              </button>
            </div>
          </div>
        )}

        {/* Metadatos del pedido */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
          <div className="rounded-lg border border-[#C6A66B]/15 bg-[#101010] p-4 space-y-1.5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#C6A66B]">
              Datos del cliente
            </p>
            <p className="font-medium text-[#F5EFE3]">
              {lastOrderPreview.customerName}
            </p>
            {lastOrderPreview.customerPhoneNormalized && (
              <p className="text-xs text-[#A3A3A3]">
                Celular: {lastOrderPreview.customerPhoneNormalized}
              </p>
            )}
            {lastOrderPreview.customerEmail && (
              <p className="text-xs text-[#A3A3A3]">
                Correo: {lastOrderPreview.customerEmail}
              </p>
            )}
            {lastOrderPreview.captureMode === 'vendedor' && (
              <p className="text-xs text-[#C6A66B]">
                Capturado por vendedor
                {lastOrderPreview.sellerName ? `: ${lastOrderPreview.sellerName}` : ''}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-[#C6A66B]/15 bg-[#101010] p-4 space-y-1.5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#C6A66B]">
              Estado y registro
            </p>
            <p className="text-xs text-[#A3A3A3]">
              Fecha: <span className="text-[#F5EFE3]">{formatMexicoDateTime(lastOrderPreview.createdAtIso)}</span>
            </p>
            <p className="text-xs text-[#A3A3A3]">
              Estado del pedido:{' '}
              <span className="text-[#C6A66B] font-medium">
                {lastOrderPreview.orderStatus}
              </span>
            </p>
            <p className="text-xs text-[#A3A3A3]">
              Entrega: <span className="text-[#F5EFE3]">{lastOrderPreview.deliveryMethod}</span>
            </p>
            <p className="text-xs text-[#A3A3A3]">
              Estado de pago: <span className="text-[#F5EFE3]">{lastOrderPreview.paymentStatus}</span>
            </p>
          </div>
        </div>

        {lastOrderPreview.customerNotes && (
          <div className="mt-4 rounded-lg border border-[#C6A66B]/15 bg-[#101010] p-4">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#C6A66B]">
              Comentarios del pedido
            </p>
            <p className="mt-1 text-xs text-[#F5EFE3]/90">
              {lastOrderPreview.customerNotes}
            </p>
          </div>
        )}

        {/* Tabla de productos */}
        <div className="mt-8">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C6A66B] font-sans mb-3">
            Productos solicitados
          </h2>
          <div className="overflow-x-auto rounded-lg border border-[#C6A66B]/20 bg-[#101010]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-[#C6A66B]/20 text-[11px] uppercase tracking-wider text-[#A3A3A3]">
                <tr>
                  <th className="px-4 py-3 font-medium">Producto</th>
                  <th className="px-4 py-3 font-medium text-center">Cant.</th>
                  <th className="px-4 py-3 font-medium text-right">Precio</th>
                  <th className="px-4 py-3 font-medium text-right">Importe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C6A66B]/10">
                {lastOrderPreview.items.map((item) => (
                  <tr key={`${item.productId}-${item.variantId}`}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#F5EFE3]">{item.productName}</p>
                      <p className="text-[11px] text-[#C6A66B]">{item.presentation}</p>
                    </td>
                    <td className="px-4 py-3 text-center text-[#F5EFE3]">
                      {item.quantity}
                    </td>
                    <td className="px-4 py-3 text-right text-[#A3A3A3]">
                      {formatMxnFromCents(item.unitPriceCents)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[#F5EFE3]">
                      {formatMxnFromCents(item.lineTotalCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-[#C6A66B]/25">
                <tr>
                  <td colSpan={3} className="px-4 py-4 text-right font-medium text-[#F5EFE3]">
                    Importe estimado
                  </td>
                  <td className="px-4 py-4 text-right text-lg font-semibold text-[#C6A66B]">
                    {formatMxnFromCents(lastOrderPreview.totalCents)} MXN
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Contacto oficial */}
        <div className="mt-6 text-center text-xs text-[#A3A3A3]">
          Contacto oficial: {storeSettings.primaryEmail} · {storeSettings.instagramHandle}
        </div>

        {/* Botones de acción */}
        <div className="no-print mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-[#C6A66B]/20 pt-6">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C6A66B] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#101010] hover:bg-[#DFC592] transition-colors"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Resumen copiado' : 'Copiar resumen del pedido'}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg border border-[#C6A66B]/40 bg-[#101010] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F5EFE3] hover:border-[#C6A66B] hover:text-[#C6A66B] transition-colors"
          >
            <Printer className="h-4 w-4" />
            Imprimir resumen
          </button>

          {whatsappHref ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-600/20 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-300 hover:bg-emerald-600/30 transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Contactar por WhatsApp
            </a>
          ) : (
            <span
              title="Se habilitará en cuanto Mexicanitos valide el número comercial oficial"
              className="inline-flex items-center gap-2 rounded-lg border border-[#C6A66B]/15 bg-[#101010]/60 px-4 py-3 text-[11px] text-[#A3A3A3]"
            >
              <MessageCircle className="h-4 w-4 text-[#A3A3A3]" />
              WhatsApp pendiente de validar número comercial
            </span>
          )}

          <Link
            to="/catalogo"
            className="inline-flex items-center gap-2 rounded-lg border border-[#C6A66B]/25 px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#C6A66B] hover:border-[#C6A66B]"
          >
            Continuar comprando
          </Link>
        </div>
      </div>
    </div>
  )
}
