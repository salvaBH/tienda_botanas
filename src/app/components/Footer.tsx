import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Instagram, Mail, Phone } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useStoreSettings } from '../context/StoreSettingsContext'
import { getActiveCategories } from '../services/catalogService'
import { BrandLogo } from './BrandLogo'
import { SeasonalSnowDrift } from './SeasonalSnowfall'

export function Footer() {
  const storeSettings = useStoreSettings()
  const { catalogVersion } = useCart()
  const categories = useMemo(() => getActiveCategories(), [catalogVersion])

  return (
    <footer className="no-print border-t border-[#C6A66B]/20 bg-[#0B0B0B] text-[#F5EFE3]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Marca */}
          <div className="space-y-4">
            <BrandLogo size="md" />
            <p className="text-sm text-[#A3A3A3] leading-relaxed">
              <span className="text-[#F5EFE3] font-medium">{storeSettings.brandName}</span>.{' '}
              Botanas selectas y sabores de autor pensados para disfrutar y compartir.
            </p>
            <p className="text-xs uppercase tracking-[0.18em] text-[#C6A66B]">
              — {storeSettings.tagline} —
            </p>
          </div>

          {/* Navegación */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#C6A66B] font-sans mb-4">
              Tienda
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A3A3A3]">
              <li>
                <Link to="/" className="hover:text-[#F5EFE3] transition-colors">
                  Inicio
                </Link>
              </li>
              <li>
                <Link to="/catalogo" className="hover:text-[#F5EFE3] transition-colors">
                  Catálogo completo
                </Link>
              </li>
              <li>
                <Link to="/lista-precios" className="hover:text-[#F5EFE3] transition-colors">
                  Lista de precios imprimible
                </Link>
              </li>
              <li>
                <Link to="/carrito" className="hover:text-[#F5EFE3] transition-colors">
                  Carrito de compras
                </Link>
              </li>
              <li>
                <Link to="/nosotros" className="hover:text-[#F5EFE3] transition-colors">
                  Nosotros
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="hover:text-[#F5EFE3] transition-colors">
                  Contacto
                </Link>
              </li>
            </ul>
          </div>

          {/* Categorías */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#C6A66B] font-sans mb-4">
              Categorías
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A3A3A3]">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/categoria/${cat.slug}`}
                    className="hover:text-[#F5EFE3] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacto oficial */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#C6A66B] font-sans mb-4">
              Contacto oficial
            </h3>
            <ul className="space-y-3 text-sm text-[#A3A3A3]">
              <li className="flex items-start gap-2.5">
                <Instagram className="h-4 w-4 text-[#C6A66B] shrink-0 mt-0.5" />
                <a
                  href={storeSettings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#F5EFE3] transition-colors"
                >
                  {storeSettings.instagramHandle}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-[#C6A66B] shrink-0 mt-0.5" />
                <div className="flex flex-col">
                  <a
                    href={`mailto:${storeSettings.primaryEmail}`}
                    className="hover:text-[#F5EFE3] transition-colors"
                  >
                    {storeSettings.primaryEmail}
                  </a>
                  <a
                    href={`mailto:${storeSettings.secondaryEmail}`}
                    className="text-xs hover:text-[#F5EFE3] transition-colors mt-0.5"
                  >
                    {storeSettings.secondaryEmail}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-[#C6A66B] shrink-0 mt-0.5" />
                {storeSettings.phoneValidatedForWhatsApp && storeSettings.whatsappNumberE164 ? (
                  <a
                    href={`tel:+${storeSettings.whatsappNumberE164}`}
                    className="hover:text-[#F5EFE3] transition-colors"
                  >
                    {storeSettings.phoneDisplayRaw}
                  </a>
                ) : (
                  <span className="text-xs leading-relaxed">
                    {storeSettings.phoneDisplayRaw}
                  </span>
                )}
              </li>
            </ul>
          </div>
        </div>

        {/* Legal y derechos */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#C6A66B]/15 pt-8 text-xs text-[#A3A3A3] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {storeSettings.brandName}. Todos los derechos reservados.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/aviso-privacidad" className="hover:text-[#C6A66B] transition-colors">
              Aviso de privacidad
            </Link>
            <Link to="/terminos" className="hover:text-[#C6A66B] transition-colors">
              Términos y condiciones
            </Link>
          </div>
        </div>
      </div>

      {/* Acumulado sutil de nieve en la base de la página (solo si efecto nieve está activo) */}
      <SeasonalSnowDrift />
    </footer>
  )
}
