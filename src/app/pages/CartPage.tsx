import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CameraOff, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { formatMxnFromCents } from '../utils/format'
import { useStoreSettings } from '../context/StoreSettingsContext'

export function CartPage() {
  const storeSettings = useStoreSettings()
  const {
    items,
    totalUnits,
    subtotalCents,
    discountCents,
    estimatedTotalCents,
    updateQuantity,
    removeItem,
    clearCart,
    showToast,
  } = useCart()

  const handleClear = () => {
    clearCart()
    showToast('Carrito vaciado.')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#C6A66B]/20 pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
            Tu selección
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl text-[#F5EFE3]">
            Carrito de compras
          </h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 text-xs text-[#A3A3A3] hover:text-red-400 transition-colors self-start sm:self-auto"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Vaciar carrito
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#C6A66B]/30 bg-[#101010] text-[#C6A66B]">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="mt-5 font-display text-2xl text-[#F5EFE3]">
            Aún no has agregado productos
          </h2>
          <p className="mt-2 max-w-md mx-auto text-sm text-[#A3A3A3]">
            Explora el catálogo de Mexicanitos de Autor y elige tus presentaciones favoritas para iniciar tu pedido.
          </p>
          <Link
            to="/catalogo"
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#C6A66B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#101010] hover:bg-[#DFC592]"
          >
            Explorar catálogo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Lista de partidas */}
          <div className="lg:col-span-8 space-y-4">
            {items.map(({ product, variant, quantity, lineTotalCents }) => {
              const img = product.images[0]
              return (
                <div
                  key={`${product.id}-${variant.id}`}
                  className="flex flex-col gap-4 rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4 sm:flex-row sm:items-center"
                >
                  <Link
                    to={`/producto/${product.slug}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-[#C6A66B]/20 bg-[#0B0B0B] flex items-center justify-center"
                  >
                    {img ? (
                      <img
                        src={img.url}
                        alt={img.altText}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <CameraOff className="h-6 w-6 text-[#C6A66B]/60" />
                    )}
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/producto/${product.slug}`}
                      className="font-display text-lg text-[#F5EFE3] hover:text-[#C6A66B] transition-colors"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-[#C6A66B]">
                      {variant.label} · SKU {variant.sku}
                    </p>
                    <p className="mt-1 text-xs text-[#A3A3A3]">
                      Precio unitario: {formatMxnFromCents(variant.priceCents)} MXN
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="inline-flex items-center rounded-lg border border-[#C6A66B]/25 bg-[#101010]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(product.id, variant.id, quantity - 1)
                        }
                        aria-label="Disminuir cantidad"
                        className="px-3 py-2 text-[#F5EFE3] hover:text-[#C6A66B]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-sm font-medium">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(product.id, variant.id, quantity + 1)
                        }
                        aria-label="Aumentar cantidad"
                        className="px-3 py-2 text-[#F5EFE3] hover:text-[#C6A66B]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-base font-semibold text-[#F5EFE3]">
                        {formatMxnFromCents(lineTotalCents)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id, variant.id)}
                        aria-label={`Eliminar ${product.name}`}
                        className="text-[#A3A3A3] hover:text-red-400 p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}

            <div className="pt-2">
              <Link
                to="/catalogo"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-[#C6A66B] hover:text-[#DFC592]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Continuar comprando
              </Link>
            </div>
          </div>

          {/* Resumen de importes */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-[#C6A66B]/30 bg-[#1A1A1A] p-6 space-y-5">
              <h2 className="font-display text-2xl text-[#F5EFE3]">
                Resumen del pedido
              </h2>

              <div className="space-y-3 border-y border-[#C6A66B]/15 py-4 text-sm">
                <div className="flex justify-between text-[#A3A3A3]">
                  <span>Unidades totales</span>
                  <span className="text-[#F5EFE3]">{totalUnits}</span>
                </div>
                <div className="flex justify-between text-[#A3A3A3]">
                  <span>Subtotal</span>
                  <span className="text-[#F5EFE3]">
                    {formatMxnFromCents(subtotalCents)} MXN
                  </span>
                </div>
                <div className="flex justify-between text-[#A3A3A3]">
                  <span>Descuentos autorizados</span>
                  <span className="text-[#F5EFE3]">
                    {formatMxnFromCents(discountCents)} MXN
                  </span>
                </div>
                <div className="flex justify-between text-[#A3A3A3]">
                  <span>Modalidad de entrega</span>
                  <span className="text-[#C6A66B]">
                    {storeSettings.deliveryDefaultMethod}
                  </span>
                </div>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-[#F5EFE3]">
                  Importe estimado
                </span>
                <span className="text-2xl font-semibold text-[#C6A66B]">
                  {formatMxnFromCents(estimatedTotalCents)}{' '}
                  <span className="text-xs font-normal text-[#A3A3A3]">MXN</span>
                </span>
              </div>

              <p className="text-xs text-[#A3A3A3] leading-relaxed">
                {storeSettings.deliveryConfirmationMessage}
              </p>

              <Link
                to="/pedido"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#C6A66B] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#101010] hover:bg-[#DFC592] transition-colors"
              >
                Proceder al registro del pedido
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
