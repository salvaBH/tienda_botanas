import type {
  Category,
  LocalOrderPreview,
  OrderCaptureMode,
  Product,
  StoreSettings,
} from '../types/store'

export const API_BASE = (import.meta.env.VITE_POCKETBASE_URL || '').replace(/\/$/, '')

export function resolveAssetUrl(url: string | null | undefined): string {
  if (!url) return ''
  if (url.startsWith('/api/files/')) {
    return `${API_BASE}${url}`
  }
  return url
}

export interface RemoteCatalogResponse {
  categories: Category[]
  products: Product[]
  settings: Partial<StoreSettings> | null
}

export interface SubmitOrderItemPayload {
  variantId: string
  sku: string
  quantity: number
  expectedUnitPriceCents: number
}

export interface SubmitOrderPayload {
  captureMode: OrderCaptureMode
  sellerName?: string
  customerName: string
  customerPhone: string
  customerEmail?: string
  customerNotes?: string
  privacyAccepted: boolean
  marketingConsent: boolean
  acceptPriceChanges?: boolean
  idempotencyKey: string
  items: SubmitOrderItemPayload[]
}

export interface PriceChangeNotice {
  sku: string
  productName: string
  presentation: string
  previousPriceCents: number
  currentPriceCents: number
}

export interface UnavailableItemNotice {
  sku: string
  productName?: string
  presentation?: string
  reason: string
}

export type SubmitOrderResult =
  | {
      ok: true
      deduplicated: boolean
      order: LocalOrderPreview
    }
  | {
      ok: false
      code:
        | 'VALIDATION_ERROR'
        | 'PRICE_CHANGED'
        | 'PRODUCT_UNAVAILABLE'
        | 'RATE_LIMITED'
        | 'NETWORK_ERROR'
        | 'SERVER_ERROR'
      message: string
      fieldErrors?: Record<string, string>
      priceChanges?: PriceChangeNotice[]
      updatedSubtotalCents?: number
      unavailableItems?: UnavailableItemNotice[]
    }

export async function fetchRemoteCatalog(): Promise<RemoteCatalogResponse | null> {
  try {
    const res = await fetch(`${API_BASE}/api/mexicanitos/catalog`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return null
    const data = (await res.json()) as RemoteCatalogResponse
    if (!Array.isArray(data.categories) || !Array.isArray(data.products)) {
      return null
    }
    const categories = data.categories.map((c) => ({
      ...c,
      imageUrl: c.imageUrl ? resolveAssetUrl(c.imageUrl) : null,
    }))
    const products = data.products.map((p) => ({
      ...p,
      images: (p.images || []).map((img) => ({
        ...img,
        url: resolveAssetUrl(img.url),
      })),
    }))
    return { ...data, categories, products }
  } catch {
    return null
  }
}

export async function submitOrderToServer(
  payload: SubmitOrderPayload
): Promise<SubmitOrderResult> {
  try {
    const res = await fetch(`${API_BASE}/api/mexicanitos/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    })

    const data = await res.json().catch(() => ({}))

    if (res.ok && data?.order) {
      return {
        ok: true,
        deduplicated: Boolean(data.deduplicated),
        order: data.order as LocalOrderPreview,
      }
    }

    if (res.status === 400 && data?.code === 'VALIDATION_ERROR') {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: data.message || 'Revisa los datos capturados.',
        fieldErrors: data.fieldErrors,
      }
    }

    if (res.status === 409 && data?.code === 'PRICE_CHANGED') {
      return {
        ok: false,
        code: 'PRICE_CHANGED',
        message:
          data.message ||
          'Algunos precios cambiaron recientemente. Revisa los nuevos importes antes de confirmar.',
        priceChanges: data.priceChanges || [],
        updatedSubtotalCents: data.updatedSubtotalCents,
      }
    }

    if (res.status === 409 && data?.code === 'PRODUCT_UNAVAILABLE') {
      return {
        ok: false,
        code: 'PRODUCT_UNAVAILABLE',
        message:
          data.message ||
          'Uno o más productos de tu carrito ya no están disponibles.',
        unavailableItems: data.unavailableItems || [],
      }
    }

    if (res.status === 429) {
      return {
        ok: false,
        code: 'RATE_LIMITED',
        message:
          data.message ||
          'Demasiados intentos en poco tiempo. Espera unos minutos e intenta de nuevo.',
      }
    }

    return {
      ok: false,
      code: 'SERVER_ERROR',
      message:
        data?.message ||
        'No fue posible registrar tu pedido en el servidor. Tus productos siguen en tu carrito.',
    }
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message:
        'Sin conexión con el servidor de Mexicanitos. Tus productos siguen seguros en tu carrito; intenta de nuevo cuando recuperes conexión.',
    }
  }
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `mxt-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
}
