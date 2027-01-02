export type AvailabilityStatus =
  | 'available'
  | 'out_of_stock'
  | 'temporarily_unavailable'
  | 'no_vigente'
  | 'futura'

export type CatalogStatus = 'vigente' | 'no_vigente' | 'futura'

export type ProductBadge =
  | 'ESENCIAL'
  | 'CONSENTIDO'
  | 'FAVORITO'
  | 'FAVORITO***'
  | 'NUEVO'
  | 'RECIENTE'
  | 'DESTACADO DE LA SEMANA'
  | null

export type PresentationType =
  | 'Frasco 6.7 oz'
  | 'Bolsa Medium'
  | 'Bolsa Big 1'
  | 'Bolsa Big 2'
  | 'Bolsa Big 3'
  | 'Bolsa Small'
  | 'Bolsa Big'
  | 'Bolsa Extra Big'

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  shortTagline: string
  imageUrl: string | null
  displayOrder: number
  isActive: boolean
}

export interface ProductVariant {
  id: string
  productId: string
  sku: string
  presentation: PresentationType
  label: string
  netContent: number
  unit: 'g' | 'kg'
  /** Exact price in MXN cents to avoid floating point issues (e.g., 7900 = $79.00 MXN) */
  priceCents: number
  availabilityStatus: AvailabilityStatus
  isActive: boolean
}

export interface ProductImage {
  id: string
  url: string
  altText: string
  displayOrder: number
  isPrimary: boolean
}

export interface Product {
  id: string
  categoryId: string
  name: string
  slug: string
  shortDescription: string
  description: string
  /** Only populated when explicitly provided in official catalog; never invented */
  ingredients: string | null
  /** Null until administratively provided; never invented */
  allergens: string | null
  /** Null until administratively provided; never invented */
  nutritionalInformation: string | null
  badge: ProductBadge
  isFeatured: boolean
  isNew: boolean
  popularityRank: number
  isActive: boolean
  hasOfficialPhoto: boolean
  images: ProductImage[]
  variants: ProductVariant[]
}

export interface CartItem {
  productId: string
  variantId: string
  quantity: number
}

export interface CartItemResolved {
  product: Product
  variant: ProductVariant
  quantity: number
  lineTotalCents: number
}

export type OrderCaptureMode = 'cliente' | 'vendedor'

export interface OrderDraftInput {
  captureMode: OrderCaptureMode
  sellerName?: string
  customerName: string
  customerPhone: string
  customerEmail?: string
  customerNotes?: string
  privacyAccepted: boolean
  marketingConsent: boolean
}

export interface OrderItemSnapshot {
  productId: string
  variantId: string
  productName: string
  presentation: string
  sku: string
  unitPriceCents: number
  quantity: number
  lineTotalCents: number
}

export type OrderStatus =
  | 'Pendiente de confirmación'
  | 'Pago anticipado'
  | 'Confirmado'
  | 'Orden Producción PT'
  | 'Empacado'
  | 'En preparación'
  | 'Listo para entrega'
  | 'En entrega'
  | 'Entregado'
  | 'Cobrado'
  | 'Caducado'
  | 'Cancelado'

export interface LocalOrderPreview {
  folio: string
  createdAtIso: string
  captureMode: OrderCaptureMode
  sellerName?: string
  customerName: string
  customerPhoneNormalized: string
  customerEmail?: string
  customerNotes?: string
  deliveryMethod: string
  deliveryDate?: string
  productionDate?: string
  expiresAtIso?: string
  notificationChannel?: string
  orderStatus: OrderStatus
  paymentStatus: 'Pendiente' | 'Parcial' | 'Pagado' | 'Reembolsado'
  subtotalCents: number
  discountCents: number
  totalCents: number
  items: OrderItemSnapshot[]
  editToken?: string
  emailNotificationStatus?: 'sent' | 'skipped' | 'failed'
  /** Indicates Phase 1 preview mode before Phase 2 server persistence */
  isPhase1Preview: boolean
}

export interface StoreSettings {
  brandName: string
  appName: string
  tagline: string
  logoUrl: string
  instagramHandle: string
  instagramUrl: string
  primaryEmail: string
  secondaryEmail: string
  /** Stored raw per requirement: requires explicit owner validation before enabling clickable tel/WhatsApp links */
  phoneDisplayRaw: string
  phoneValidatedForWhatsApp: boolean
  whatsappNumberE164: string | null
  currency: 'MXN'
  timezone: 'America/Mexico_City'
  heroTitle: string
  heroSubtitle: string
  heroPrimaryCta: string
  heroSecondaryCta: string
  deliveryDefaultMethod: string
  deliveryConfirmationMessage: string
  seasonalEffect: 'none' | 'snow'
  businessHours?: string
  minimumOrderCents?: number
  maintenanceMode?: boolean
  privacyNoticeVersion?: string
  privacyNoticeApproved?: boolean
  privacyNoticeText?: string
  termsVersion?: string
  termsApproved?: boolean
  termsText?: string
  homeSections: {
    categories: boolean
    featured: boolean
    favorites: boolean
    newArrivals: boolean
    howToOrder: boolean
    contactBanner: boolean
  }
}
