import { useMemo, useState, type FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ChevronDown, Menu, Search, ShoppingBag, X } from 'lucide-react'
import { getActiveCategories } from '../services/catalogService'
import { useCart } from '../context/CartContext'
import { BrandLogo } from './BrandLogo'

export function Header() {
  const { totalUnits, openDrawer, catalogVersion } = useCart()
  const categories = useMemo(() => getActiveCategories(), [catalogVersion])
  const navigate = useNavigate()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    setSearchOpen(false)
    setMobileMenuOpen(false)
    if (trimmed) {
      navigate(`/catalogo?q=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/catalogo')
    }
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-xs uppercase tracking-[0.16em] transition-colors ${
      isActive ? 'text-[#C6A66B] font-semibold' : 'text-[#F5EFE3]/85 hover:text-[#C6A66B]'
    }`

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#C6A66B]/20 bg-[#101010]/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          to="/"
          aria-label="Inicio — Tienda Mexicanitos"
          className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A66B] rounded-md"
        >
          <BrandLogo size="sm" showTagline />
        </Link>

        {/* Navegación Desktop */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Navegación principal">
          <NavLink to="/" end className={navLinkClass}>
            Inicio
          </NavLink>
          <NavLink to="/catalogo" className={navLinkClass}>
            Catálogo
          </NavLink>

          {/* Dropdown Categorías */}
          <div
            className="relative"
            onMouseEnter={() => setCategoriesOpen(true)}
            onMouseLeave={() => setCategoriesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCategoriesOpen((v) => !v)}
              aria-expanded={categoriesOpen}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#F5EFE3]/85 hover:text-[#C6A66B] transition-colors py-2"
            >
              Categorías
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  categoriesOpen ? 'rotate-180 text-[#C6A66B]' : ''
                }`}
              />
            </button>
            {categoriesOpen && (
              <div className="absolute left-0 top-full w-64 pt-1">
                <div className="rounded-lg border border-[#C6A66B]/25 bg-[#1A1A1A] p-2 shadow-2xl">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/categoria/${cat.slug}`}
                      onClick={() => setCategoriesOpen(false)}
                      className="block rounded-md px-3 py-2.5 text-sm text-[#F5EFE3] hover:bg-[#101010] hover:text-[#C6A66B] transition-colors"
                    >
                      <span className="block font-medium">{cat.name}</span>
                      <span className="block text-[11px] text-[#A3A3A3] truncate">
                        {cat.shortTagline}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <NavLink to="/nosotros" className={navLinkClass}>
            Nosotros
          </NavLink>
          <NavLink to="/contacto" className={navLinkClass}>
            Contacto
          </NavLink>
        </nav>

        {/* Buscador y Carrito */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Buscador desktop compacto */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center rounded-full border border-[#C6A66B]/25 bg-[#1A1A1A] px-3 py-1.5 focus-within:border-[#C6A66B] transition-colors"
            role="search"
          >
            <Search className="h-3.5 w-3.5 text-[#A3A3A3] shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar botanas..."
              aria-label="Buscar productos"
              className="w-36 lg:w-44 bg-transparent pl-2 text-xs text-[#F5EFE3] placeholder:text-[#A3A3A3] focus:outline-none"
            />
          </form>

          {/* Botón buscador móvil */}
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Abrir buscador"
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A66B]/25 bg-[#1A1A1A] text-[#F5EFE3] hover:border-[#C6A66B] transition-colors"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Botón carrito */}
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Abrir carrito de compras (${totalUnits} unidades)`}
            className="relative inline-flex items-center gap-2 rounded-full border border-[#C6A66B]/50 bg-[#1A1A1A] px-3.5 py-2 text-xs font-medium text-[#F5EFE3] hover:bg-[#C6A66B] hover:text-[#101010] transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline tracking-wide">Carrito</span>
            <span
              className="inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-[#C6A66B] px-1.5 text-[11px] font-bold text-[#101010]"
              aria-live="polite"
            >
              {totalUnits}
            </span>
          </button>

          {/* Menú hamburguesa móvil */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A66B]/25 bg-[#1A1A1A] text-[#F5EFE3] hover:border-[#C6A66B] transition-colors"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Barra de búsqueda móvil desplegable */}
      {searchOpen && (
        <div className="md:hidden border-t border-[#C6A66B]/15 bg-[#1A1A1A] px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="flex gap-2" role="search">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar nueces, mango, gomitas, chocolate..."
              aria-label="Buscar productos"
              autoFocus
              className="flex-1 rounded-md border border-[#C6A66B]/30 bg-[#101010] px-3 py-2 text-sm text-[#F5EFE3] placeholder:text-[#A3A3A3] focus:border-[#C6A66B] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-md bg-[#C6A66B] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#101010]"
            >
              Buscar
            </button>
          </form>
        </div>
      )}

      {/* Menú móvil */}
      {mobileMenuOpen && (
        <nav
          aria-label="Menú móvil"
          className="lg:hidden border-t border-[#C6A66B]/20 bg-[#141414] px-4 py-5 space-y-4"
        >
          <div className="flex flex-col space-y-2">
            {[
              { to: '/', label: 'Inicio' },
              { to: '/catalogo', label: 'Catálogo completo' },
              { to: '/carrito', label: `Mi carrito (${totalUnits})` },
              { to: '/nosotros', label: 'Nosotros' },
              { to: '/contacto', label: 'Contacto' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-[#F5EFE3] hover:bg-[#1A1A1A] hover:text-[#C6A66B]"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="border-t border-[#C6A66B]/15 pt-4">
            <p className="px-3 pb-2 text-[11px] uppercase tracking-[0.18em] text-[#C6A66B]">
              Categorías
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/categoria/${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-[#A3A3A3] hover:bg-[#1A1A1A] hover:text-[#F5EFE3]"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
