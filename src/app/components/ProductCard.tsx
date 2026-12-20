import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CameraOff, Check, Plus, Sparkles } from 'lucide-react'
import type { Product } from '../types/store'
import { getCategoryById, getMinPriceCents } from '../services/catalogService'
import { formatMxnFromCents } from '../utils/format'
import { useCart } from '../context/CartContext'

interface ProductCardProps {
  product: Product
}

const badgeStyles: Record<string, string> = {
  FAVORITO: 'bg-[#C6A66B] text-[#101010] border-[#C6A66B]',
  NUEVO: 'bg-[#F5EFE3] text-[#101010] border-[#F5EFE3]',
  RECIENTE: 'bg-[#F5EFE3]/90 text-[#101010] border-[#F5EFE3]',
  CONSENTIDO: 'bg-[#101010]/90 text-[#C6A66B] border-[#C6A66B]/60',
  ESENCIAL: 'bg-[#101010]/85 text-[#F5EFE3] border-[#F5EFE3]/30',
}

export function ProductCard({ product }: ProductCardProps) {
  const category = getCategoryById(product.categoryId)
  const activeVariants = product.variants.filter((v) => v.isActive)
  const [selectedVariantId, setSelectedVariantId] = useState(
    activeVariants[0]?.id ?? ''
  )
  const [justAdded, setJustAdded] = useState(false)
  const { addItem } = useCart()

  const selectedVariant =
    activeVariants.find((v) => v.id === selectedVariantId) ?? activeVariants[0]
  const minPriceCents = getMinPriceCents(product)
  const primaryImage = product.images[0]

  const isAvailable = selectedVariant?.availabilityStatus === 'available'

  const handleAdd = () => {
    if (!selectedVariant || !isAvailable) return
    addItem(product.id, selectedVariant.id, 1)
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1200)
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] transition-all duration-300 hover:border-[#C6A66B]/55 hover:shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
      {/* Fotografía limpia sin encimar gramajes sobre la imagen */}
      <Link
        to={`/producto/${product.slug}`}
        className="relative block aspect-[4/4.2] w-full overflow-hidden bg-[#0B0B0B]"
      >
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={primaryImage.altText}
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center bg-[#121212] border-b border-[#C6A66B]/10">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C6A66B]/30 bg-[#1A1A1A] text-[#C6A66B]">
              <CameraOff className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm text-[#F5EFE3]">Fotografía pendiente</p>
              <p className="mt-1 text-[11px] text-[#A3A3A3]">
                Imagen oficial por incorporar al catálogo
              </p>
            </div>
          </div>
        )}

        {product.badge && (
          <span
            className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
              badgeStyles[product.badge] ?? badgeStyles.ESENCIAL
            }`}
          >
            {product.badge === 'FAVORITO' && <Sparkles className="h-2.5 w-2.5" />}
            {product.badge}
          </span>
        )}
      </Link>

      {/* Información del producto (gramajes y presentaciones fuera de la imagen) */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em]">
          <span className="text-[#C6A66B] truncate">{category?.name}</span>
          <span
            className={`shrink-0 ${
              isAvailable ? 'text-emerald-400/90' : 'text-amber-400/90'
            }`}
          >
            {isAvailable ? 'Disponible' : 'Agotado'}
          </span>
        </div>

        <Link to={`/producto/${product.slug}`} className="mt-1.5 block">
          <h3 className="font-display text-lg font-medium leading-snug text-[#F5EFE3] group-hover:text-[#C6A66B] transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>

        <p className="mt-2 text-xs text-[#A3A3A3] leading-relaxed line-clamp-2">
          {product.shortDescription}
        </p>

        {/* Presentaciones y precio */}
        <div className="mt-auto pt-4 space-y-3">
          <div>
            <label
              htmlFor={`variant-${product.id}`}
              className="block text-[10px] uppercase tracking-[0.15em] text-[#A3A3A3] mb-1.5"
            >
              Presentación ({activeVariants.length} opciones)
            </label>
            <select
              id={`variant-${product.id}`}
              value={selectedVariant?.id ?? ''}
              onChange={(e) => setSelectedVariantId(e.target.value)}
              className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3] focus:border-[#C6A66B] focus:outline-none"
            >
              {activeVariants.map((variant) => (
                <option key={variant.id} value={variant.id}>
                  {variant.label} — {formatMxnFromCents(variant.priceCents)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end justify-between gap-2 pt-1">
            <div>
              <span className="block text-[10px] uppercase tracking-[0.14em] text-[#A3A3A3]">
                Desde {formatMxnFromCents(minPriceCents)}
              </span>
              <span className="text-lg font-semibold text-[#F5EFE3]">
                {selectedVariant ? formatMxnFromCents(selectedVariant.priceCents) : '—'}
              </span>
              <span className="ml-1 text-[10px] text-[#A3A3A3]">MXN</span>
            </div>

            <Link
              to={`/producto/${product.slug}`}
              className="text-xs font-medium text-[#C6A66B] hover:text-[#DFC592] underline underline-offset-4 transition-colors"
            >
              Ver detalles
            </Link>
          </div>

          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleAdd}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-all ${
              justAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-[#C6A66B] text-[#101010] hover:bg-[#DFC592] disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" />
                Agregado
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Agregar al carrito
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}
