import { Instagram, Mail, Phone, Clock } from 'lucide-react'
import { useStoreSettings } from '../context/StoreSettingsContext'

export function ContactPage() {
  const storeSettings = useStoreSettings()
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-[#C6A66B]/20 pb-6">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
          Canales oficiales
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl text-[#F5EFE3]">
          Contacto
        </h1>
        <p className="mt-2 text-sm text-[#A3A3A3] max-w-2xl leading-relaxed">
          Comunícate directamente con {storeSettings.brandName} para dudas sobre productos, presentaciones especiales o seguimiento de pedidos.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-6 space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C6A66B]/35 bg-[#101010] text-[#C6A66B]">
            <Mail className="h-5 w-5" />
          </div>
          <h2 className="font-display text-xl text-[#F5EFE3]">Correos oficiales</h2>
          <div className="space-y-1.5 text-sm">
            <p>
              <span className="text-[#A3A3A3]">Principal: </span>
              <a
                href={`mailto:${storeSettings.primaryEmail}`}
                className="text-[#C6A66B] hover:underline"
              >
                {storeSettings.primaryEmail}
              </a>
            </p>
            <p>
              <span className="text-[#A3A3A3]">Alternativo: </span>
              <a
                href={`mailto:${storeSettings.secondaryEmail}`}
                className="text-[#F5EFE3] hover:text-[#C6A66B]"
              >
                {storeSettings.secondaryEmail}
              </a>
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-6 space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C6A66B]/35 bg-[#101010] text-[#C6A66B]">
            <Instagram className="h-5 w-5" />
          </div>
          <h2 className="font-display text-xl text-[#F5EFE3]">Redes sociales</h2>
          <p className="text-sm text-[#A3A3A3]">
            Síguenos en Instagram para conocer novedades y presentaciones de temporada.
          </p>
          <a
            href={storeSettings.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#C6A66B] hover:underline"
          >
            {storeSettings.instagramHandle}
          </a>
        </div>

        <div className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-6 space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C6A66B]/35 bg-[#101010] text-[#C6A66B]">
            <Phone className="h-5 w-5" />
          </div>
          <h2 className="font-display text-xl text-[#F5EFE3]">Teléfono / WhatsApp</h2>
          {storeSettings.phoneValidatedForWhatsApp && storeSettings.whatsappNumberE164 ? (
            <div className="space-y-2 text-sm">
              <p>
                <a
                  href={`tel:+${storeSettings.whatsappNumberE164}`}
                  className="text-[#F5EFE3] hover:text-[#C6A66B] transition-colors font-medium"
                >
                  {storeSettings.phoneDisplayRaw}
                </a>
              </p>
              <a
                href={`https://wa.me/${storeSettings.whatsappNumberE164}?text=${encodeURIComponent(
                  'Hola, Mexicanitos. Me gustaría recibir información sobre sus productos.'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/45 bg-emerald-600/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-300 hover:bg-emerald-600/25 transition-colors"
              >
                Escribir por WhatsApp
              </a>
            </div>
          ) : (
            <p className="text-sm text-[#F5EFE3]">{storeSettings.phoneDisplayRaw}</p>
          )}
        </div>

        <div className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-6 space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C6A66B]/35 bg-[#101010] text-[#C6A66B]">
            <Clock className="h-5 w-5" />
          </div>
          <h2 className="font-display text-xl text-[#F5EFE3]">Horarios y entregas</h2>
          <p className="text-sm text-[#A3A3A3] leading-relaxed">
            {storeSettings.deliveryConfirmationMessage}
          </p>
          <p className="text-xs text-[#C6A66B]">
            Horarios específicos editables desde el panel administrativo (dato pendiente).
          </p>
        </div>
      </div>
    </div>
  )
}
