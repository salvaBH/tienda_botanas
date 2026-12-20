import { categories, products } from '../data/catalog'
import type { Category, PresentationType, Product, ProductVariant } from '../types/store'

/**
 * Capa de acceso a datos del catálogo.
 * En Fase 1 lee el catálogo oficial en memoria; en Fase 2 se conectará a Supabase
 * manteniendo los mismos contratos y tipos para no modificar las vistas.
 */

export function getActiveCategories(): Category[] {
  return [...categories]
    .filter((c) => c.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder)
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((c) => c.isActive && c.slug === slug)
}

export function getCategoryById(id: string): Category | undefined {
  return categories.find((c) => c.id === id)
}

export function getActiveProducts(): Product[] {
  return products.filter((p) => p.isActive)
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.isActive && p.slug === slug)
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id)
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
  return products.filter((p) => p.isActive && p.categoryId === category.id)
}

export function getFeaturedProducts(): Product[] {
  return products
    .filter((p) => p.isActive && p.isFeatured)
    .sort((a, b) => a.popularityRank - b.popularityRank)
}

export function getFavoriteProducts(): Product[] {
  return products
    .filter((p) => p.isActive && p.badge === 'FAVORITO')
    .sort((a, b) => a.popularityRank - b.popularityRank)
}

export function getNewProducts(): Product[] {
  return products
    .filter((p) => p.isActive && (p.isNew || p.badge === 'NUEVO' || p.badge === 'RECIENTE'))
    .sort((a, b) => a.popularityRank - b.popularityRank)
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = products.filter(
    (p) => p.isActive && p.id !== product.id && p.categoryId === product.categoryId
  )
  const others = products.filter(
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
  return products.filter((p) => p.isActive && p.categoryId === categoryId).length
}
