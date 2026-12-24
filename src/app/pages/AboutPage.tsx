import { Link } from 'react-router-dom'
import { ArrowRight, Gift, HeartHandshake, Sparkles } from 'lucide-react'
import { useStoreSettings } from '../context/StoreSettingsContext'
import { BrandLogo } from '../components/BrandLogo'

export function AboutPage() {
  const storeSettings = useStoreSettings()
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
            Nuestra marca
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#F5EFE3] leading-tight">
            {storeSettings.brandName}
          </h1>
          <p className="text-sm uppercase tracking-[0.18em] text-[#C6A66B]">
            — {storeSettings.tagline} —
          </p>
          <p className="text-base text-[#A3A3A3] leading-relaxed">
            En <strong className="text-[#F5EFE3]">{storeSettings.brandName}</strong> seleccionamos nueces, frutas deshidratadas, gomitas y enchocolatados en presentaciones pensadas tanto para el disfrute cotidiano como para compartir en reuniones, mesas de dulces y regalos especiales.
          </p>
          <p className="text-sm text-[#A3A3A3] leading-relaxed">
            Nuestro compromiso es ofrecer una experiencia clara, cercana y cuidada desde la selección de cada producto hasta la coordinación personal de tu entrega.
          </p>
          <div className="pt-2">
            <BrandLogo size="md" />
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-[#C6A66B]/30 bg-[#0B0B0B]">
            <img
              src="/productos/nuez-india.webp"
              alt="Nuez de la India Horneada — Mexicanitos de Autor"
              className="w-full aspect-[4/4.5] object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 border-t border-[#C6A66B]/20 pt-12">
        {[
          {
            icon: Sparkles,
            title: 'Selección cuidada',
            text: 'Seis colecciones con sabores dulces, salados, enchilados y enchocolatados en frascos y bolsas de varios gramajes.',
          },
          {
            icon: Gift,
            title: 'Detalles para compartir',
            text: 'Presentaciones prácticas desde 50 g hasta 1 kg y frascos de 6.7 oz ideales para regalar o disfrutar en casa.',
          },
          {
            icon: HeartHandshake,
            title: 'Atención personalizada',
            text: 'Cada pedido se confirma directamente con nuestro equipo para asegurar disponibilidad y coordinar tu entrega.',
          },
        ].map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-6 space-y-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C6A66B]/35 bg-[#101010] text-[#C6A66B]">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl text-[#F5EFE3]">{title}</h2>
            <p className="text-sm text-[#A3A3A3] leading-relaxed">{text}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#C6A66B]/25 bg-[#1A1A1A] p-8 text-center space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl text-[#F5EFE3]">
          Descubre tus favoritos en el catálogo
        </h2>
        <p className="text-sm text-[#A3A3A3] max-w-lg mx-auto">
          Arma tu pedido en línea sin pasarelas de pago ni registros complicados.
        </p>
        <div className="pt-2">
          <Link
            to="/catalogo"
            className="inline-flex items-center gap-2 rounded-lg bg-[#C6A66B] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#101010] hover:bg-[#DFC592]"
          >
            Explorar catálogo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
