import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Printer } from 'lucide-react'
import { useStoreSettings } from '../context/StoreSettingsContext'
import { getActiveProducts } from '../services/catalogService'
import type { Product } from '../types/store'
import { formatMxnFromCents } from '../utils/format'

type PriceListMode = 'menu' | '100g' | 'frasco' | '350g' | '500g' | '1kg'

interface MenuGroup {
  title: string
  categoryIds: string[]
  imageUrl: string
}

const menuGroups: MenuGroup[] = [
  {
    title: 'NUECES Y SEMILLAS',
    categoryIds: ['cat-nueces-semillas'],
    imageUrl: '/productos/pistache-salado.webp',
  },
  {
    title: 'DESHIDRATADOS',
    categoryIds: ['cat-deshidratados'],
    imageUrl: '/productos/arandanos-deshidratados.webp',
  },
  {
    title: 'DESHIDRATADOS ENCHILADOS',
    categoryIds: ['cat-deshidratados-enchilados'],
    imageUrl: '/productos/mango-enchilado.webp',
  },
  {
    title: 'GOMITAS',
    categoryIds: ['cat-gomitas', 'cat-gomitas-enchiladas'],
    imageUrl: '/productos/gomitas-aros-durazno.webp',
  },
  {
    title: 'ENCHOCOLATADOS',
    categoryIds: ['cat-enchocolatados'],
    imageUrl: '/productos/bombones-chocolate.webp',
  },
]

const modeLabels: Record<PriceListMode, { label: string; headline: string }> = {
  '100g': { label: 'Bolsa 100 g', headline: 'Lista de precios · 100 g' },
  frasco: { label: 'Frasco 6.7 oz', headline: 'Lista de precios · Frasco 6.7 oz' },
  '350g': { label: 'Bolsa 350 g', headline: 'Lista de precios · 350 g' },
  '500g': { label: 'Bolsa 500 g', headline: 'Lista de precios · 500 g' },
  '1kg': { label: 'Bolsa 1 kg', headline: 'Lista de precios · 1 kg' },
  menu: { label: 'Cartel sin precios', headline: '¡Encuéntranos aquí!' },
}

function getVariantPriceForMode(product: Product, mode: PriceListMode): string | null {
  if (mode === 'menu') return null
  const active = product.variants.filter((v) => v.isActive)
  let match = undefined
  if (mode === '100g') {
    match = active.find((v) => v.unit === 'g' && v.netContent === 100)
  } else if (mode === 'frasco') {
    match = active.find((v) => v.presentation === 'Frasco 6.7 oz')
  } else if (mode === '350g') {
    match = active.find((v) => v.unit === 'g' && (v.netContent === 350 || v.netContent === 300))
  } else if (mode === '500g') {
    match = active.find((v) => v.unit === 'g' && v.netContent === 500)
  } else if (mode === '1kg') {
    match = active.find((v) => v.unit === 'kg' && v.netContent === 1)
  }
  if (!match) return 'N/D'
  const note =
    mode === 'frasco'
      ? ` (${match.netContent} g)`
      : mode === '350g' && match.netContent !== 350
        ? ` (${match.netContent} g)`
        : ''
  return `${formatMxnFromCents(match.priceCents)}${note}`
}

export function PriceListPage() {
  const storeSettings = useStoreSettings()
  const [mode, setMode] = useState<PriceListMode>('100g')
  const allProducts = getActiveProducts()

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Controles superiores (no se imprimen) */}
      <div className="no-print mb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/catalogo"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.15em] text-[#C6A66B] hover:text-[#DFC592]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al catálogo
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C6A66B] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#101010] hover:bg-[#DFC592] transition-colors"
          >
            <Printer className="h-4 w-4" />
            Imprimir / Guardar PDF
          </button>
        </div>

        <div className="rounded-xl border border-[#C6A66B]/25 bg-[#1A1A1A] p-4">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#C6A66B] mb-2.5">
            Modelo oficial de lista de precios · Selecciona presentación
          </p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(modeLabels) as PriceListMode[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setMode(key)}
                className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                  mode === key
                    ? 'border-[#C6A66B] bg-[#C6A66B] font-semibold text-[#101010]'
                    : 'border-[#C6A66B]/30 bg-[#101010] text-[#F5EFE3] hover:border-[#C6A66B]'
                }`}
              >
                {modeLabels[key].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Póster / Menú Oficial estilo Lista_Precios_100gr.jpeg */}
      <article className="overflow-hidden rounded-xl border-2 border-[#C6A66B] bg-[#F5EFE3] text-[#101010] shadow-2xl">
        {/* Encabezado */}
        <div className="px-6 pt-8 pb-6 text-center sm:px-10">
          <img
            src={storeSettings.logoUrl}
            alt={storeSettings.brandName}
            className="mx-auto h-16 sm:h-20 w-auto object-contain mix-blend-multiply"
          />
          <div className="mt-2 flex items-center justify-center gap-3">
            <span className="h-px w-10 sm:w-16 bg-[#C6A66B]" />
            <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.26em] text-[#1A1A1A]">
              Botanas Selectas • Sabores de Autor
            </p>
            <span className="h-px w-10 sm:w-16 bg-[#C6A66B]" />
          </div>

          <h1 className="mt-4 font-display italic text-3xl sm:text-5xl font-medium text-[#101010]">
            {modeLabels[mode].headline}
          </h1>
          <div className="mx-auto mt-3 h-0.5 w-24 bg-[#C6A66B]" />
        </div>

        {/* Bloques de categorías */}
        <div className="px-5 pb-8 sm:px-10 divide-y divide-[#C6A66B]/60">
          {menuGroups.map((group) => {
            const groupProducts = allProducts.filter((p) =>
              group.categoryIds.includes(p.categoryId)
            )
            if (groupProducts.length === 0) return null

            return (
              <section
                key={group.title}
                className="grid grid-cols-1 gap-5 py-6 md:grid-cols-12 md:items-center"
              >
                {/* Tarjeta oscura de categoría */}
                <div className="md:col-span-5 flex overflow-hidden rounded-md bg-[#101010] text-[#F5EFE3] shadow-md min-h-[112px]">
                  <div className="w-28 sm:w-32 shrink-0 overflow-hidden bg-[#0B0B0B]">
                    <img
                      src={group.imageUrl}
                      alt={group.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 items-center justify-center px-4 py-3 text-center">
                    <h2 className="font-display text-base sm:text-lg tracking-[0.08em] text-[#F5EFE3] leading-snug">
                      {group.title}
                    </h2>
                  </div>
                </div>

                {/* Listado con línea dorada vertical */}
                <div className="md:col-span-7 md:border-l-2 md:border-[#C6A66B]/70 md:pl-6">
                  <ul className="space-y-1.5">
                    {groupProducts.map((product) => {
                      const price = getVariantPriceForMode(product, mode)
                      return (
                        <li
                          key={product.id}
                          className="flex items-baseline justify-between gap-3 text-sm sm:text-[15px]"
                        >
                          <Link
                            to={`/producto/${product.slug}`}
                            className="font-medium text-[#1A1A1A] hover:text-[#8E6F36] transition-colors"
                          >
                            {product.name}
                          </Link>
                          {price && (
                            <span className="shrink-0 font-semibold text-[#101010] tabular-nums">
                              {price}
                            </span>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </section>
            )
          })}
        </div>

        {/* Franja inferior oficial */}
        <div className="border-t-4 border-[#C6A66B] bg-[#101010] px-6 py-7 text-center text-[#F5EFE3]">
          <p className="font-display italic text-xl sm:text-2xl text-[#F5EFE3]">
            Date un antojo, pregunta por tu favorito.
          </p>
          <p className="mt-2 text-[11px] tracking-[0.16em] text-[#C6A66B]">
            {storeSettings.instagramHandle} · {storeSettings.primaryEmail}
          </p>
        </div>
      </article>
    </div>
  )
}
