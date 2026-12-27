import { AlertTriangle } from 'lucide-react'
import { useStoreSettings } from '../context/StoreSettingsContext'

export function TermsPage() {
  const storeSettings = useStoreSettings()
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[#C6A66B]/20 pb-6">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
          Condiciones de uso
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl text-[#F5EFE3]">
          Términos y condiciones
        </h1>
      </div>

      {!storeSettings.termsApproved && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-200 leading-relaxed">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <p>
            <strong>Borrador sujeto a revisión y aprobación ({storeSettings.termsVersion || 'v1.0-borrador'}):</strong> estos términos y condiciones son editables y deben ser aprobados por el propietario de {storeSettings.brandName} antes de habilitar operaciones públicas definitivas.
          </p>
        </div>
      )}

      {storeSettings.termsText?.trim() ? (
        <div className="whitespace-pre-line rounded-xl border border-[#C6A66B]/15 bg-[#1A1A1A] p-6 text-sm text-[#D6CFC2] leading-relaxed">
          {storeSettings.termsText}
        </div>
      ) : (
        <div className="space-y-6 text-sm text-[#A3A3A3] leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-xl text-[#F5EFE3]">
            1. Naturaleza del portal
          </h2>
          <p>
            {storeSettings.appName} permite consultar el catálogo de productos de {storeSettings.brandName}, seleccionar presentaciones y registrar solicitudes de pedido. Este portal no procesa pagos electrónicos ni solicita información bancaria.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl text-[#F5EFE3]">
            2. Precios y disponibilidad
          </h2>
          <p>
            Todos los precios se expresan en pesos mexicanos (MXN) y corresponden a la lista vigente al momento de consulta. La disponibilidad y el importe final serán confirmados por el equipo de {storeSettings.brandName} al contactar al cliente.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl text-[#F5EFE3]">
            3. Entregas y pagos
          </h2>
          <p>
            La modalidad inicial es <strong>{storeSettings.deliveryDefaultMethod}</strong>. El método de pago y la entrega se acuerdan directamente con el equipo de {storeSettings.brandName} una vez confirmado el pedido.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl text-[#F5EFE3]">
            4. Contacto y aclaraciones
          </h2>
          <p>
            Para cualquier aclaración relacionada con un pedido, contáctanos en{' '}
            <a href={`mailto:${storeSettings.primaryEmail}`} className="text-[#C6A66B] underline">
              {storeSettings.primaryEmail}
            </a>.
          </p>
        </section>
      </div>
      )}
    </div>
  )
}
