import { categories as fallbackCategories, products as fallbackProducts } from '../data/catalog'
import type { Category, PresentationType, Product, ProductVariant } from '../types/store'

/**
 * Capa de acceso a datos del catálogo.
 * Arranca con el catálogo oficial embebido para render instantáneo y se hidrata
 * automáticamente con los datos vivos de PocketBase (Fase 2).
 */

let liveCategories: Category[] = fallbackCategories
let liveProducts: Product[] = fallbackProducts
let isBackendSynced = false

export function hydrateCatalogStore(categories: Category[], products: Product[]): void {
  if (categories.length > 0) liveCategories = categories
  if (products.length > 0) liveProducts = products
  isBackendSynced = true
}

export function isCatalogSyncedWithBackend(): boolean {
  return isBackendSynced
}

export function getActiveCategories(): Category[] {
  return [...liveCategories]
    .filter((c) => c.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder)
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return liveCategories.find((c) => c.isActive && c.slug === slug)
}

export function getCategoryById(id: string): Category | undefined {
  return liveCategories.find((c) => c.id === id)
}

export function getActiveProducts(): Product[] {
  return liveProducts.filter((p) => p.isActive)
}

export function getProductBySlug(slug: string): Product | undefined {
  return liveProducts.find((p) => p.isActive && p.slug === slug)
}

export function getProductById(id: string): Product | undefined {
  return liveProducts.find((p) => p.id === id)
}

export function getVariantById(
  product: Product,
  variantId: string
): ProductVariant | undefined {
  return product.variants.find((v) => v.id === variantId && v.isActive)
}

export function getProductsByCategorySlug(slug: string): Product[] {
  const category = getCategoryBySlug(slug)
  if (!category) return []
  return liveProducts.filter((p) => p.isActive && p.categoryId === category.id)
}

export function getFeaturedProducts(): Product[] {
  return liveProducts
    .filter((p) => p.isActive && p.isFeatured)
    .sort((a, b) => a.popularityRank - b.popularityRank)
}

export function getFavoriteProducts(): Product[] {
  return liveProducts
    .filter((p) => p.isActive && p.badge === 'FAVORITO')
    .sort((a, b) => a.popularityRank - b.popularityRank)
}

export function getNewProducts(): Product[] {
  return liveProducts
    .filter((p) => p.isActive && (p.isNew || p.badge === 'NUEVO' || p.badge === 'RECIENTE'))
    .sort((a, b) => a.popularityRank - b.popularityRank)
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = liveProducts.filter(
    (p) => p.isActive && p.id !== product.id && p.categoryId === product.categoryId
  )
  const others = liveProducts.filter(
    (p) => p.isActive && p.id !== product.id && p.categoryId !== product.categoryId && p.hasOfficialPhoto
  )
  return [...sameCategory, ...others].slice(0, limit)
}

export function getMinPriceCents(product: Product): number {
  const activeVariants = product.variants.filter((v) => v.isActive)
  if (!activeVariants.length) return 0
  return Math.min(...activeVariants.map((v) => v.priceCents))
}

export function getMaxPriceCents(product: Product): number {
  const activeVariants = product.variants.filter((v) => v.isActive)
  if (!activeVariants.length) return 0
  return Math.max(...activeVariants.map((v) => v.priceCents))
}

export function getAllPresentationTypes(): PresentationType[] {
  return [
    'Frasco 6.7 oz',
    'Bolsa Small',
    'Bolsa Medium',
    'Bolsa Big',
    'Bolsa Extra Big',
  ]
}

export function getProductCountByCategory(categoryId: string): number {
  return liveProducts.filter((p) => p.isActive && p.categoryId === categoryId).length
}
