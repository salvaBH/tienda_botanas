import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CameraOff,
  Check,
  Info,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
} from 'lucide-react'
import {
  getCategoryById,
  getProductBySlug,
  getRelatedProducts,
} from '../services/catalogService'
import { formatMxnFromCents } from '../utils/format'
import { useCart } from '../context/CartContext'
import { ProductCard } from '../components/ProductCard'

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const product = slug ? getProductBySlug(slug) : undefined
  const { addItem, openDrawer, showToast } = useCart()

  const activeVariants = product ? product.variants.filter((v) => v.isActive) : []
  const [selectedVariantId, setSelectedVariantId] = useState(
    activeVariants[0]?.id ?? ''
  )
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [copiedShare, setCopiedShare] = useState(false)

  useEffect(() => {
    if (product) {
      const firstActive = product.variants.find((v) => v.isActive)
      setSelectedVariantId(firstActive?.id ?? '')
      setActiveImageIndex(0)
      setQuantity(1)
      document.title = `${product.name} | Tienda Mexicanitos`
    }
  }, [product?.id, product?.name])

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[#C6A66B]">
          Producto no encontrado
        </p>
        <h1 className="mt-2 font-display text-3xl text-[#F5EFE3]">
          Este producto no está disponible
        </h1>
        <p className="mt-3 text-sm text-[#A3A3A3]">
          Es posible que el enlace haya cambiado. Te invitamos a explorar el catálogo completo.
        </p>
        <Link
          to="/catalogo"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#C6A66B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#101010] hover:bg-[#DFC592]"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al catálogo
        </Link>
      </div>
    )
  }

  const category = getCategoryById(product.categoryId)
  const selectedVariant =
    activeVariants.find((v) => v.id === selectedVariantId) ?? activeVariants[0]
  const related = getRelatedProducts(product, 4)
  const primaryImage = product.images[activeImageIndex] ?? product.images[0]
  const isAvailable = selectedVariant?.availabilityStatus === 'available'

  const handleAddToCart = () => {
    if (!selectedVariant || !isAvailable) return
    addItem(product.id, selectedVariant.id, quantity)
    openDrawer()
  }

  const handleShare = async () => {
    const shareUrl = window.location.href
    const shareData = {
      title: `${product.name} — Tienda Mexicanitos`,
      text: product.shortDescription,
      url: shareUrl,
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData)
        return
      } catch {
        // Si el usuario cancela, continuar o salir silenciosamente
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopiedShare(true)
      showToast('Enlace del producto copiado al portapapeles.')
      window.setTimeout(() => setCopiedShare(false), 2000)
    } catch {
      showToast('Copia la dirección desde tu navegador para compartir este producto.')
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Ruta de navegación"
        className="flex flex-wrap items-center gap-2 text-xs text-[#A3A3A3] mb-6"
      >
        <Link to="/" className="hover:text-[#C6A66B]">
          Inicio
        </Link>
        <span>/</span>
        <Link to="/catalogo" className="hover:text-[#C6A66B]">
          Catálogo
        </Link>
        {category && (
          <>
            <span>/</span>
            <Link to={`/categoria/${category.slug}`} className="hover:text-[#C6A66B]">
              {category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#C6A66B]">{product.name}</span>
      </nav>

      {/* Detalle principal */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Galería */}
        <div className="lg:col-span-6 space-y-3">
          <div className="overflow-hidden rounded-2xl border border-[#C6A66B]/25 bg-[#0B0B0B]">
            {primaryImage ? (
              <img
                src={primaryImage.url}
                alt={primaryImage.altText}
                className="w-full aspect-square object-cover"
              />
            ) : (
              <div className="flex aspect-square w-full flex-col items-center justify-center gap-4 px-8 text-center bg-[#141414]">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#C6A66B]/35 bg-[#1A1A1A] text-[#C6A66B]">
                  <CameraOff className="h-7 w-7" />
                </div>
                <div className="max-w-xs">
                  <p className="font-display text-xl text-[#F5EFE3]">
                    Fotografía pendiente
                  </p>
                  <p className="mt-2 text-xs text-[#A3A3A3] leading-relaxed">
                    La imagen oficial de este producto se cargará desde el catálogo oficial de Mexicanitos de Autor.
                  </p>
                </div>
              </div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((image, idx) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`Ver fotografía ${idx + 1} de ${product.name}`}
                  className={`h-20 w-20 overflow-hidden rounded-lg border-2 bg-[#0B0B0B] transition-all ${
                    idx === activeImageIndex
                      ? 'border-[#C6A66B]'
                      : 'border-[#C6A66B]/20 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={image.url}
                    alt={image.altText}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Información comercial y selector de variantes */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex flex-wrap items-center gap-2.5">
            {category && (
              <Link
                to={`/categoria/${category.slug}`}
                className="text-xs uppercase tracking-[0.18em] text-[#C6A66B] hover:underline"
              >
                {category.name}
              </Link>
            )}
            {product.badge && (
              <span className="rounded-full border border-[#C6A66B]/45 bg-[#1A1A1A] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C6A66B]">
                {product.badge}
              </span>
            )}
          </div>

          <h1 className="mt-3 font-display text-3xl sm:text-4xl text-[#F5EFE3] leading-tight">
            {product.name}
          </h1>

          <p className="mt-4 text-sm sm:text-base text-[#A3A3A3] leading-relaxed">
            {product.description}
          </p>

          {/* Precio y SKU de la variante seleccionada */}
          {selectedVariant && (
            <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4 border-y border-[#C6A66B]/15 py-4">
              <div>
                <span className="text-3xl font-semibold text-[#F5EFE3]">
                  {formatMxnFromCents(selectedVariant.priceCents)}
                </span>
                <span className="ml-1.5 text-xs uppercase tracking-wider text-[#A3A3A3]">
                  MXN
                </span>
                <p className="mt-1 text-xs text-[#C6A66B]">
                  {selectedVariant.label}
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    isAvailable
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {isAvailable ? 'Disponible' : 'Agotado'}
                </span>
                <p className="mt-1 text-[11px] text-[#A3A3A3]">
                  SKU: {selectedVariant.sku}
                </p>
              </div>
            </div>
          )}

          {/* Selector de presentaciones */}
          <div className="mt-6">
            <p className="text-xs uppercase tracking-[0.16em] text-[#C6A66B] mb-3">
              Elige tu presentación y gramaje
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {activeVariants.map((variant) => {
                const isSelected = variant.id === selectedVariant?.id
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left transition-all ${
                      isSelected
                        ? 'border-[#C6A66B] bg-[#C6A66B]/15 text-[#F5EFE3]'
                        : 'border-[#C6A66B]/20 bg-[#1A1A1A] text-[#F5EFE3]/85 hover:border-[#C6A66B]/50'
                    }`}
                  >
                    <div>
                      <span className="block text-xs font-semibold">
                        {variant.presentation}
                      </span>
                      <span className="block text-[11px] text-[#A3A3A3]">
                        {variant.netContent} {variant.unit}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-[#C6A66B]">
                      {formatMxnFromCents(variant.priceCents)}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Cantidad y acciones */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex items-center justify-between rounded-lg border border-[#C6A66B]/30 bg-[#1A1A1A] sm:w-36">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Disminuir cantidad"
                className="px-4 py-3 text-[#F5EFE3] hover:text-[#C6A66B]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                aria-label="Aumentar cantidad"
                className="px-4 py-3 text-[#F5EFE3] hover:text-[#C6A66B]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!isAvailable}
              onClick={handleAddToCart}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#C6A66B] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#101010] hover:bg-[#DFC592] disabled:opacity-50 transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              Agregar al carrito ·{' '}
              {selectedVariant
                ? formatMxnFromCents(selectedVariant.priceCents * quantity)
                : ''}
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Compartir producto"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#C6A66B]/35 bg-[#1A1A1A] px-4 py-3.5 text-xs font-medium text-[#F5EFE3] hover:border-[#C6A66B] hover:text-[#C6A66B] transition-colors"
            >
              {copiedShare ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span className="sm:hidden">Copiado</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" />
                  <span className="sm:hidden">Compartir</span>
                </>
              )}
            </button>
          </div>

          {/* Información de ingredientes / alérgenos / tabla nutrimental (sin inventar datos) */}
          <div className="mt-8 space-y-3 rounded-xl border border-[#C6A66B]/15 bg-[#1A1A1A] p-5">
            {product.ingredients && (
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#C6A66B] font-sans">
                  Ingredientes declarados
                </h2>
                <p className="mt-1.5 text-sm text-[#F5EFE3]/90">
                  {product.ingredients}
                </p>
              </div>
            )}

            <div className="flex items-start gap-2.5 text-xs text-[#A3A3A3] leading-relaxed">
              <Info className="h-4 w-4 text-[#C6A66B] shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#F5EFE3]/90">
                  Información nutrimental y alérgenos (dato pendiente)
                </p>
                <p className="mt-0.5">
                  La tabla nutrimental y declaración formal de alérgenos se cargarán directamente por Mexicanitos de Autor desde el panel administrativo. Si tienes alguna alergia alimentaria, consúltanos antes de confirmar tu pedido.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Productos relacionados */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-[#C6A66B]/15 pt-12">
          <div className="mb-8">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
              También te puede gustar
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl text-[#F5EFE3]">
              Productos relacionados
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
