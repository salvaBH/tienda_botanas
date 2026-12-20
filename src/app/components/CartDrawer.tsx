import { Link } from 'react-router-dom'
import { CameraOff, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { formatMxnFromCents } from '../utils/format'

export function CartDrawer() {
  const {
    items,
    totalUnits,
    subtotalCents,
    estimatedTotalCents,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart()

  if (!isDrawerOpen) return null

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
    >
      {/* Fondo oscuro */}
      <button
        type="button"
        aria-label="Cerrar carrito"
        onClick={closeDrawer}
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
      />

      {/* Panel lateral */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#C6A66B]/25 bg-[#141414] text-[#F5EFE3] shadow-2xl">
        {/* Encabezado */}
        <div className="flex items-center justify-between border-b border-[#C6A66B]/20 px-5 py-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66B]">
              Tu selección
            </p>
            <h2 className="font-display text-xl text-[#F5EFE3]">
              Carrito{' '}
              <span className="font-sans text-sm font-normal text-[#A3A3A3]">
                ({totalUnits} {totalUnits === 1 ? 'unidad' : 'unidades'})
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Cerrar carrito"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C6A66B]/25 text-[#F5EFE3] hover:border-[#C6A66B] hover:text-[#C6A66B] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Lista de productos */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A66B]/30 bg-[#1A1A1A] text-[#C6A66B] mb-4">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="font-display text-lg text-[#F5EFE3]">
                Tu carrito está vacío
              </p>
              <p className="mt-1.5 max-w-xs text-xs text-[#A3A3A3] leading-relaxed">
                Explora nuestras nueces, frutas deshidratadas, gomitas y enchocolatados para armar tu pedido.
              </p>
              <Link
                to="/catalogo"
                onClick={closeDrawer}
                className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#C6A66B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#101010] hover:bg-[#DFC592] transition-colors"
              >
                Explorar catálogo
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map(({ product, variant, quantity, lineTotalCents }) => {
                const img = product.images[0]
                return (
                  <li
                    key={`${product.id}-${variant.id}`}
                    className="flex gap-3.5 rounded-lg border border-[#C6A66B]/15 bg-[#1A1A1A] p-3"
                  >
                    <Link
                      to={`/producto/${product.slug}`}
                      onClick={closeDrawer}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-[#0B0B0B] border border-[#C6A66B]/15 flex items-center justify-center"
                    >
                      {img ? (
                        <img
                          src={img.url}
                          alt={img.altText}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <CameraOff className="h-5 w-5 text-[#C6A66B]/60" />
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/producto/${product.slug}`}
                          onClick={closeDrawer}
                          className="text-sm font-medium text-[#F5EFE3] hover:text-[#C6A66B] line-clamp-2 leading-snug"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(product.id, variant.id)}
                          aria-label={`Eliminar ${product.name}`}
                          className="text-[#A3A3A3] hover:text-red-400 p-1 transition-colors shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="mt-0.5 text-[11px] text-[#C6A66B]">
                        {variant.label}
                      </p>
                      <p className="text-[11px] text-[#A3A3A3]">
                        {formatMxnFromCents(variant.priceCents)} c/u
                      </p>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-[#C6A66B]/25 bg-[#101010]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(product.id, variant.id, quantity - 1)
                            }
                            aria-label="Disminuir cantidad"
                            className="px-2 py-1 text-[#F5EFE3] hover:text-[#C6A66B]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-7 text-center text-xs font-medium">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(product.id, variant.id, quantity + 1)
                            }
                            aria-label="Aumentar cantidad"
                            className="px-2 py-1 text-[#F5EFE3] hover:text-[#C6A66B]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#F5EFE3]">
                          {formatMxnFromCents(lineTotalCents)}
                        </span>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Pie del drawer */}
        {items.length > 0 && (
          <div className="border-t border-[#C6A66B]/20 bg-[#101010] px-5 py-4 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#A3A3A3]">
                <span>Subtotal</span>
                <span>{formatMxnFromCents(subtotalCents)} MXN</span>
              </div>
              <div className="flex items-center justify-between text-base font-semibold text-[#F5EFE3]">
                <span>Importe estimado</span>
                <span className="text-[#C6A66B]">
                  {formatMxnFromCents(estimatedTotalCents)} MXN
                </span>
              </div>
            </div>

            <p className="text-[11px] text-[#A3A3A3] leading-relaxed">
              Sin cobros en línea. Mexicanitos confirmará disponibilidad, importe final y entrega.
            </p>

            <div className="grid grid-cols-1 gap-2 pt-1">
              <Link
                to="/pedido"
                onClick={closeDrawer}
                className="w-full inline-flex items-center justify-center rounded-lg bg-[#C6A66B] px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#101010] hover:bg-[#DFC592] transition-colors"
              >
                Registrar pedido
              </Link>
              <Link
                to="/carrito"
                onClick={closeDrawer}
                className="w-full inline-flex items-center justify-center rounded-lg border border-[#C6A66B]/35 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F5EFE3] hover:border-[#C6A66B] hover:text-[#C6A66B] transition-colors"
              >
                Ver carrito completo
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
