import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { FileText, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import {
  getActiveCategories,
  getActiveProducts,
  getAllPresentationTypes,
  getCategoryBySlug,
  getMinPriceCents,
} from '../services/catalogService'
import type { PresentationType } from '../types/store'
import { useCart } from '../context/CartContext'
import { ProductCard } from '../components/ProductCard'

type SortOption = 'popularidad' | 'alfabetico' | 'precio-asc' | 'precio-desc' | 'novedades'

export function CatalogPage() {
  const { slug } = useParams<{ slug?: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { catalogVersion } = useCart()

  const categories = getActiveCategories()
  const allProducts = getActiveProducts()
  void catalogVersion
  const presentations = getAllPresentationTypes()
  const activeCategory = slug ? getCategoryBySlug(slug) : undefined

  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    activeCategory?.id ?? 'all'
  )
  const [selectedPresentation, setSelectedPresentation] = useState<
    PresentationType | 'all'
  >('all')
  const [onlyAvailable, setOnlyAvailable] = useState(true)
  const [maxPricePesos, setMaxPricePesos] = useState<number>(1000)
  const [sortBy, setSortBy] = useState<SortOption>(
    (searchParams.get('orden') as SortOption) || 'popularidad'
  )
  const [filtersMobileOpen, setFiltersMobileOpen] = useState(false)

  useEffect(() => {
    setSelectedCategoryId(activeCategory?.id ?? 'all')
    if (activeCategory) {
      document.title = `${activeCategory.name} | Tienda Mexicanitos`
    }
  }, [activeCategory])

  useEffect(() => {
    const qParam = searchParams.get('q')
    if (qParam !== null) setQuery(qParam)
    const ordenParam = searchParams.get('orden') as SortOption | null
    if (ordenParam) setSortBy(ordenParam)
  }, [searchParams])

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    const list = allProducts.filter((product) => {
      if (selectedCategoryId !== 'all' && product.categoryId !== selectedCategoryId) {
        return false
      }

      if (normalizedQuery) {
        const haystack = [
          product.name,
          product.shortDescription,
          product.description,
          product.ingredients ?? '',
          product.badge ?? '',
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(normalizedQuery)) return false
      }

      if (selectedPresentation !== 'all') {
        const hasPres = product.variants.some(
          (v) => v.isActive && v.presentation === selectedPresentation
        )
        if (!hasPres) return false
      }

      if (onlyAvailable) {
        const hasAvail = product.variants.some(
          (v) => v.isActive && v.availabilityStatus === 'available'
        )
        if (!hasAvail) return false
      }

      const minPrice = getMinPriceCents(product) / 100
      if (minPrice > maxPricePesos) return false

      return true
    })

    const sorted = [...list]
    switch (sortBy) {
      case 'alfabetico':
        sorted.sort((a, b) => a.name.localeCompare(b.name, 'es-MX'))
        break
      case 'precio-asc':
        sorted.sort((a, b) => getMinPriceCents(a) - getMinPriceCents(b))
        break
      case 'precio-desc':
        sorted.sort((a, b) => getMinPriceCents(b) - getMinPriceCents(a))
        break
      case 'novedades':
        sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew) || a.popularityRank - b.popularityRank)
        break
      case 'popularidad':
      default:
        sorted.sort((a, b) => a.popularityRank - b.popularityRank)
        break
    }

    return sorted
  }, [
    allProducts,
    selectedCategoryId,
    query,
    selectedPresentation,
    onlyAvailable,
    maxPricePesos,
    sortBy,
  ])

  const hasActiveFilters =
    query.trim() !== '' ||
    selectedCategoryId !== 'all' ||
    selectedPresentation !== 'all' ||
    !onlyAvailable ||
    maxPricePesos < 1000

  const resetFilters = () => {
    setQuery('')
    setSelectedCategoryId(activeCategory?.id ?? 'all')
    setSelectedPresentation('all')
    setOnlyAvailable(true)
    setMaxPricePesos(1000)
    setSortBy('popularidad')
    setSearchParams({})
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Encabezado de catálogo / categoría */}
      <div className="border-b border-[#C6A66B]/20 pb-8">
        <div className="flex items-center gap-2 text-xs text-[#A3A3A3] mb-3">
          <Link to="/" className="hover:text-[#C6A66B]">
            Inicio
          </Link>
          <span>/</span>
          <Link to="/catalogo" className="hover:text-[#C6A66B]">
            Catálogo
          </Link>
          {activeCategory && (
            <>
              <span>/</span>
              <span className="text-[#C6A66B]">{activeCategory.name}</span>
            </>
          )}
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
              {activeCategory ? 'Categoría' : 'Catálogo oficial'}
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl text-[#F5EFE3]">
              {activeCategory ? activeCategory.name : 'Nuestros productos'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#A3A3A3] leading-relaxed">
              {activeCategory
                ? activeCategory.description
                : 'Selecciona tu presentación favorita (Frasco 6.7 oz o bolsas desde 50 g hasta 1 kg) y agrégala a tu pedido.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/lista-precios"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/40 bg-[#1A1A1A] px-3.5 py-2 text-xs font-medium text-[#C6A66B] hover:border-[#C6A66B] hover:bg-[#C6A66B] hover:text-[#101010] transition-colors"
            >
              <FileText className="h-3.5 w-3.5" />
              Lista de precios
            </Link>
            <p className="text-xs uppercase tracking-[0.16em] text-[#A3A3A3]">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'producto' : 'productos'}
            </p>
          </div>
        </div>

        {/* Pestañas rápidas de categorías */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            to="/catalogo"
            onClick={() => setSelectedCategoryId('all')}
            className={`rounded-full border px-4 py-1.5 text-xs transition-colors ${
              selectedCategoryId === 'all'
                ? 'border-[#C6A66B] bg-[#C6A66B] font-semibold text-[#101010]'
                : 'border-[#C6A66B]/25 bg-[#1A1A1A] text-[#F5EFE3] hover:border-[#C6A66B]'
            }`}
          >
            Todas ({allProducts.length})
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/categoria/${cat.slug}`}
              className={`rounded-full border px-4 py-1.5 text-xs transition-colors ${
                selectedCategoryId === cat.id
                  ? 'border-[#C6A66B] bg-[#C6A66B] font-semibold text-[#101010]'
                  : 'border-[#C6A66B]/25 bg-[#1A1A1A] text-[#F5EFE3] hover:border-[#C6A66B]'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Barra de búsqueda, filtros y ordenamiento */}
      <div className="mt-6 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Buscador */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A3A3A3]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre o descripción..."
              aria-label="Buscar productos por nombre o descripción"
              className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#1A1A1A] py-2.5 pl-10 pr-9 text-sm text-[#F5EFE3] placeholder:text-[#A3A3A3] focus:border-[#C6A66B] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A3A3A3] hover:text-[#F5EFE3]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setFiltersMobileOpen((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#C6A66B]/30 bg-[#1A1A1A] px-3.5 py-2.5 text-xs font-medium text-[#F5EFE3] hover:border-[#C6A66B]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#C6A66B]" />
              Filtros
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-catalog" className="text-xs text-[#A3A3A3]">
                Ordenar:
              </label>
              <select
                id="sort-catalog"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-lg border border-[#C6A66B]/25 bg-[#1A1A1A] px-3 py-2.5 text-xs text-[#F5EFE3] focus:border-[#C6A66B] focus:outline-none"
              >
                <option value="popularidad">Más solicitados</option>
                <option value="novedades">Novedades</option>
                <option value="alfabetico">Alfabético (A–Z)</option>
                <option value="precio-asc">Precio: menor a mayor</option>
                <option value="precio-desc">Precio: mayor a menor</option>
              </select>
            </div>
          </div>
        </div>

        {/* Panel expandible de filtros avanzados */}
        {filtersMobileOpen && (
          <div className="grid grid-cols-1 gap-5 rounded-xl border border-[#C6A66B]/25 bg-[#1A1A1A] p-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="filter-presentation"
                className="block text-[11px] uppercase tracking-[0.14em] text-[#C6A66B] mb-2"
              >
                Presentación
              </label>
              <select
                id="filter-presentation"
                value={selectedPresentation}
                onChange={(e) =>
                  setSelectedPresentation(e.target.value as PresentationType | 'all')
                }
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3] focus:border-[#C6A66B] focus:outline-none"
              >
                <option value="all">Todas las presentaciones</option>
                {presentations.map((pres) => (
                  <option key={pres} value={pres}>
                    {pres}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-max-price"
                className="block text-[11px] uppercase tracking-[0.14em] text-[#C6A66B] mb-2"
              >
                Precio inicial hasta: ${maxPricePesos} MXN
              </label>
              <input
                id="filter-max-price"
                type="range"
                min={30}
                max={1000}
                step={10}
                value={maxPricePesos}
                onChange={(e) => setMaxPricePesos(Number(e.target.value))}
                className="w-full accent-[#C6A66B]"
              />
              <div className="flex justify-between text-[10px] text-[#A3A3A3] mt-1">
                <span>$30</span>
                <span>$1,000</span>
              </div>
            </div>

            <div className="flex items-center">
              <label className="inline-flex items-center gap-2.5 text-xs text-[#F5EFE3] cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="h-4 w-4 rounded border-[#C6A66B]/50 bg-[#101010] accent-[#C6A66B]"
                />
                Solo productos disponibles
              </label>
            </div>

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/35 px-3.5 py-2 text-xs text-[#C6A66B] hover:bg-[#C6A66B] hover:text-[#101010] transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Limpiar filtros
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Grid de resultados */}
      {filteredProducts.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] px-6 py-16 text-center">
          <p className="font-display text-2xl text-[#F5EFE3]">
            No encontramos productos con estos filtros
          </p>
          <p className="mt-2 text-sm text-[#A3A3A3]">
            Intenta ajustar tu búsqueda o explorar otra categoría del catálogo.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#C6A66B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#101010] hover:bg-[#DFC592]"
            >
              <RotateCcw className="h-4 w-4" />
              Restablecer filtros
            </button>
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
