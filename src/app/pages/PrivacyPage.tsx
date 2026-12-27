import { AlertTriangle } from 'lucide-react'
import { useStoreSettings } from '../context/StoreSettingsContext'

export function PrivacyPage() {
  const storeSettings = useStoreSettings()
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[#C6A66B]/20 pb-6">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
          Protección de datos personales
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl text-[#F5EFE3]">
          Aviso de privacidad
        </h1>
      </div>

      {!storeSettings.privacyNoticeApproved && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-200 leading-relaxed">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <p>
            <strong>Borrador sujeto a revisión y aprobación ({storeSettings.privacyNoticeVersion || 'v1.0-borrador'}):</strong> este texto es una base editable que debe ser revisada y aprobada por el propietario de {storeSettings.brandName} (y, en su caso, asesoría legal) antes de la publicación definitiva del portal.
          </p>
        </div>
      )}

      {storeSettings.privacyNoticeText?.trim() ? (
        <div className="whitespace-pre-line rounded-xl border border-[#C6A66B]/15 bg-[#1A1A1A] p-6 text-sm text-[#D6CFC2] leading-relaxed">
          {storeSettings.privacyNoticeText}
        </div>
      ) : (
        <div className="space-y-6 text-sm text-[#A3A3A3] leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-xl text-[#F5EFE3]">
            1. Responsable del tratamiento
          </h2>
          <p>
            <strong className="text-[#F5EFE3]">{storeSettings.brandName}</strong>, con correo electrónico de contacto{' '}
            <span className="text-[#C6A66B]">{storeSettings.primaryEmail}</span> (y alternativo {storeSettings.secondaryEmail}), es responsable del tratamiento de los datos personales recabados a través de {storeSettings.appName}.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl text-[#F5EFE3]">
            2. Datos personales recabados
          </h2>
          <p>
            Aplicamos un principio de minimización de datos. Para registrar un pedido únicamente solicitamos:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Nombre completo (obligatorio).</li>
            <li>Número celular a 10 dígitos (obligatorio).</li>
            <li>Correo electrónico (opcional).</li>
            <li>Comentarios relacionados con el pedido (opcional).</li>
          </ul>
          <p>
            No solicitamos información bancaria, datos de tarjetas, fecha de nacimiento, identificaciones oficiales ni domicilio en el registro inicial del pedido.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl text-[#F5EFE3]">
            3. Finalidades del tratamiento
          </h2>
          <p>
            <strong className="text-[#F5EFE3]">Finalidades primarias:</strong> registrar, confirmar disponibilidad, dar seguimiento y coordinar la entrega de los pedidos solicitados.
          </p>
          <p>
            <strong className="text-[#F5EFE3]">Finalidades secundarias (opcionales):</strong> envío de novedades o promociones únicamente cuando el titular haya otorgado su consentimiento expreso e independiente.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl text-[#F5EFE3]">
            4. Derechos ARCO y contacto
          </h2>
          <p>
            En términos de la legislación mexicana aplicable en materia de protección de datos personales en posesión de particulares, el titular puede ejercer sus derechos de Acceso, Rectificación, Cancelación u Oposición (ARCO), así como revocar su consentimiento, enviando una solicitud al correo{' '}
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
