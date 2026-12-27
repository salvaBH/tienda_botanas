import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ClipboardCheck,
  Instagram,
  Mail,
  MessageSquareText,
  ShoppingBag,
  Sparkles,
} from 'lucide-react'
import { useStoreSettings } from '../context/StoreSettingsContext'
import { useCart } from '../context/CartContext'
import {
  getActiveCategories,
  getFavoriteProducts,
  getFeaturedProducts,
  getNewProducts,
  getProductCountByCategory,
} from '../services/catalogService'
import { ProductCard } from '../components/ProductCard'

export function HomePage() {
  const storeSettings = useStoreSettings()
  const { catalogVersion } = useCart()
  void catalogVersion
  const categories = getActiveCategories()
  const featured = getFeaturedProducts().slice(0, 4)
  const favorites = getFavoriteProducts().slice(0, 4)
  const newArrivals = getNewProducts().slice(0, 4)

  return (
    <div className="bg-[#101010] text-[#F5EFE3]">
      {/* HERO PRINCIPAL */}
      <section className="relative overflow-hidden border-b border-[#C6A66B]/20">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Copy principal */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C6A66B]/40 bg-[#1A1A1A] px-3.5 py-1.5 text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{storeSettings.brandName}</span>
              </div>

              <h1 className="font-display text-4xl font-medium leading-[1.12] text-[#F5EFE3] sm:text-5xl lg:text-[3.4rem]">
                {storeSettings.heroTitle}
              </h1>

              <p className="max-w-xl text-base text-[#A3A3A3] leading-relaxed sm:text-lg">
                {storeSettings.heroSubtitle}
              </p>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                <Link
                  to="/catalogo"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C6A66B] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#101010] hover:bg-[#DFC592] transition-colors"
                >
                  {storeSettings.heroPrimaryCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/nosotros"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#C6A66B]/45 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F5EFE3] hover:border-[#C6A66B] hover:text-[#C6A66B] transition-colors"
                >
                  {storeSettings.heroSecondaryCta}
                </Link>
              </div>

              {/* Atributos sobrios sin afirmaciones no autorizadas */}
              <div className="grid grid-cols-3 gap-4 border-t border-[#C6A66B]/15 pt-6 text-left">
                <div>
                  <p className="font-display text-2xl text-[#C6A66B]">25</p>
                  <p className="text-[11px] text-[#A3A3A3] mt-0.5">
                    Productos en catálogo
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl text-[#C6A66B]">6</p>
                  <p className="text-[11px] text-[#A3A3A3] mt-0.5">
                    Colecciones selectas
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl text-[#C6A66B]">50 g – 1 kg</p>
                  <p className="text-[11px] text-[#A3A3A3] mt-0.5">
                    Frascos y bolsas
                  </p>
                </div>
              </div>
            </div>

            {/* Composición fotográfica oficial sobre fondo oscuro */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-3 sm:gap-4">
                <div className="col-span-7 overflow-hidden rounded-2xl border border-[#C6A66B]/30 bg-[#0B0B0B] shadow-2xl">
                  <img
                    src="/productos/bombones-chocolate.webp"
                    alt="Bombones Cubiertos de Chocolate — Mexicanitos de Autor"
                    className="h-full w-full aspect-[4/5] object-cover"
                  />
                </div>
                <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
                  <div className="overflow-hidden rounded-2xl border border-[#C6A66B]/25 bg-[#0B0B0B] shadow-xl">
                    <img
                      src="/productos/almendra-matcha.webp"
                      alt="Almendra Cubierta con Chocolate y Matcha — Mexicanitos de Autor"
                      className="h-full w-full aspect-[4/4.4] object-cover"
                    />
                  </div>
                  <div className="flex-1 rounded-2xl border border-[#C6A66B]/25 bg-[#1A1A1A] p-4 flex flex-col justify-between">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66B]">
                      {storeSettings.tagline}
                    </p>
                    <p className="mt-2 font-display text-sm sm:text-base text-[#F5EFE3] leading-snug">
                      Elige tus presentaciones favoritas y arma tu pedido en minutos, sin pagos en línea.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORÍAS DE PRODUCTOS */}
      {storeSettings.homeSections.categories && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
                Colecciones
              </p>
              <h2 className="mt-1 font-display text-3xl text-[#F5EFE3]">
                Explora por categoría
              </h2>
            </div>
            <Link
              to="/catalogo"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#C6A66B] hover:text-[#DFC592] transition-colors"
            >
              Ver todo el catálogo
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const count = getProductCountByCategory(category.id)
              return (
                <Link
                  key={category.id}
                  to={`/categoria/${category.slug}`}
                  className="group relative flex items-center gap-4 overflow-hidden rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4 transition-all hover:border-[#C6A66B]/60 hover:bg-[#1E1C19]"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[#C6A66B]/20 bg-[#0B0B0B]">
                    {category.imageUrl && (
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#C6A66B]">
                      {count} {count === 1 ? 'producto' : 'productos'}
                    </span>
                    <h3 className="mt-0.5 font-display text-lg text-[#F5EFE3] group-hover:text-[#C6A66B] transition-colors truncate">
                      {category.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#A3A3A3] line-clamp-2">
                      {category.shortTagline}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#C6A66B]/70 shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* PRODUCTOS DESTACADOS */}
      {storeSettings.homeSections.featured && (
        <section className="border-t border-[#C6A66B]/15 bg-[#141414]">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
                  Selección de autor
                </p>
                <h2 className="mt-1 font-display text-3xl text-[#F5EFE3]">
                  Productos destacados
                </h2>
              </div>
              <Link
                to="/catalogo"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#C6A66B] hover:text-[#DFC592]"
              >
                Ver todos
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* MÁS SOLICITADOS / FAVORITOS */}
      {storeSettings.homeSections.favorites && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
                Preferidos por nuestros clientes
              </p>
              <h2 className="mt-1 font-display text-3xl text-[#F5EFE3]">
                Favoritos de la semana
              </h2>
            </div>
            <Link
              to="/catalogo?orden=popularidad"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#C6A66B] hover:text-[#DFC592]"
            >
              Ver más solicitados
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {favorites.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* NOVEDADES */}
      {storeSettings.homeSections.newArrivals && newArrivals.length > 0 && (
        <section className="border-t border-[#C6A66B]/15 bg-[#141414]">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
                  Recién llegados
                </p>
                <h2 className="mt-1 font-display text-3xl text-[#F5EFE3]">
                  Novedades
                </h2>
              </div>
              <Link
                to="/catalogo?orden=novedades"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#C6A66B] hover:text-[#DFC592]"
              >
                Explorar novedades
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CÓMO REALIZAR UN PEDIDO */}
      {storeSettings.homeSections.howToOrder && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
              Proceso sencillo y directo
            </p>
            <h2 className="mt-2 font-display text-3xl text-[#F5EFE3]">
              ¿Cómo realizar un pedido?
            </h2>
            <p className="mt-3 text-sm text-[#A3A3A3] leading-relaxed">
              No necesitas crear cuenta ni ingresar datos bancarios. Ideal tanto para clientes directos como para vendedores que capturan pedidos.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                icon: ShoppingBag,
                title: 'Elige tus productos',
                text: 'Explora el catálogo, selecciona el gramaje o frasco de tu preferencia y agrégalo al carrito.',
              },
              {
                step: '02',
                icon: ClipboardCheck,
                title: 'Registra el pedido',
                text: 'Captura únicamente nombre, número celular (10 dígitos) y correo opcional. Sin contraseñas ni cobros en línea.',
              },
              {
                step: '03',
                icon: MessageSquareText,
                title: 'Confirmación y entrega',
                text: storeSettings.deliveryConfirmationMessage,
              },
            ].map(({ step, icon: Icon, title, text }) => (
              <div
                key={step}
                className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#C6A66B]/40 bg-[#101010] text-[#C6A66B]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-2xl text-[#C6A66B]/45">
                    {step}
                  </span>
                </div>
                <h3 className="font-display text-xl text-[#F5EFE3]">{title}</h3>
                <p className="text-sm text-[#A3A3A3] leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* REGALOS Y PRESENTACIONES ESPECIALES + CONTACTO */}
      {storeSettings.homeSections.contactBanner && (
        <section className="border-t border-[#C6A66B]/20 bg-[#161513]">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
                  Ediciones especiales y regalos
                </p>
                <h2 className="mt-1 font-display text-3xl text-[#F5EFE3]">
                  Detalles para regalar y compartir
                </h2>
              </div>
              <Link
                to="/lista-precios"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#C6A66B] hover:text-[#DFC592]"
              >
                Ver lista de precios oficial
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Caja Especial de 4 Frascos */}
              <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-[#C6A66B]/30 bg-[#101010] flex flex-col">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#0B0B0B]">
                  <img
                    src="/productos/caja-regalo-01.webp"
                    alt="Nuestra Caja Especial de 4 frascos — Mexicanitos de Autor"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <span className="inline-block rounded-full border border-[#C6A66B]/45 bg-[#1A1A1A] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C6A66B]">
                      Regalo · Precio por cotizar
                    </span>
                    <h3 className="mt-2.5 font-display text-2xl text-[#F5EFE3]">
                      Nuestra Caja Especial (4 frascos)
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                      Incluye 4 frascos seleccionados: Gomitas de frutas (165 g), Nuez de la India horneada (120 g), Cacahuate artesanal sin cáscara (140 g) y Arándanos deshidratados enchilados (140 g).
                    </p>
                  </div>
                  <Link
                    to="/contacto"
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#C6A66B] hover:text-[#DFC592]"
                  >
                    Solicitar cotización
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Dulces de Dátil y Nuez (Frasco + Arbolito) */}
              <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-[#C6A66B]/30 bg-[#101010] flex flex-col">
                <div className="grid grid-cols-2 gap-1 bg-[#0B0B0B]">
                  <img
                    src="/productos/dulce-nuez-datil-frasco.webp"
                    alt="Dulces de Dátil y Nuez en frasco 185 g — Mexicanitos de Autor"
                    loading="lazy"
                    className="aspect-square w-full object-cover"
                  />
                  <img
                    src="/productos/dulce-nuez-datil-arbolito.webp"
                    alt="Dulces de Dátil y Nuez edición arbolito 145 g — Mexicanitos de Autor"
                    loading="lazy"
                    className="aspect-square w-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <span className="inline-block rounded-full border border-[#C6A66B]/45 bg-[#1A1A1A] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C6A66B]">
                      Temporada · Precio pendiente
                    </span>
                    <h3 className="mt-2.5 font-display text-2xl text-[#F5EFE3]">
                      Dulces de Dátil y Nuez
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                      Disponibles en presentación Frasco (185 g) y edición especial Arbolito (145 g). Contáctanos para confirmar disponibilidad y precio vigente.
                    </p>
                  </div>
                  <Link
                    to="/contacto"
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#C6A66B] hover:text-[#DFC592]"
                  >
                    Preguntar por disponibilidad
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#C6A66B]/30 bg-[#101010] p-6 sm:p-10 lg:flex-row lg:items-center">
              <div className="max-w-xl space-y-2">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
                  Atención directa
                </p>
                <h2 className="font-display text-2xl sm:text-3xl text-[#F5EFE3]">
                  Date un antojo, pregunta por tu favorito.
                </h2>
                <p className="text-sm text-[#A3A3A3] leading-relaxed">
                  Escríbenos o síguenos en nuestras redes oficiales para conocer novedades, mesas de dulces y pedidos corporativos.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={storeSettings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#C6A66B]/45 bg-[#1A1A1A] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F5EFE3] hover:border-[#C6A66B] hover:text-[#C6A66B] transition-colors"
                >
                  <Instagram className="h-4 w-4 text-[#C6A66B]" />
                  {storeSettings.instagramHandle}
                </a>
                <Link
                  to="/contacto"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C6A66B] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#101010] hover:bg-[#DFC592] transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  Contacto
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
