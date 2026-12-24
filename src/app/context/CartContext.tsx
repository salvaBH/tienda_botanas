import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  getProductById,
  getVariantById,
  hydrateCatalogStore,
} from '../services/catalogService'
import { fetchRemoteCatalog } from '../services/apiClient'
import { useStoreSettingsUpdater } from './StoreSettingsContext'
import type { CartItem, CartItemResolved, LocalOrderPreview } from '../types/store'

const CART_STORAGE_KEY = 'tienda_mexicanitos_cart_v1'

interface ToastMessage {
  id: number
  text: string
}

interface CartContextValue {
  items: CartItemResolved[]
  totalUnits: number
  subtotalCents: number
  discountCents: number
  estimatedTotalCents: number
  isDrawerOpen: boolean
  openDrawer: () => void
  closeDrawer: () => void
  addItem: (productId: string, variantId: string, quantity?: number) => void
  updateQuantity: (productId: string, variantId: string, quantity: number) => void
  removeItem: (productId: string, variantId: string) => void
  clearCart: () => void
  toast: ToastMessage | null
  showToast: (text: string) => void
  lastOrderPreview: LocalOrderPreview | null
  setLastOrderPreview: (order: LocalOrderPreview | null) => void
  catalogVersion: number
  refreshCatalog: () => Promise<void>
}

const CartContext = createContext<CartContextValue | null>(null)

function readInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (entry): entry is CartItem =>
        typeof entry?.productId === 'string' &&
        typeof entry?.variantId === 'string' &&
        typeof entry?.quantity === 'number' &&
        entry.quantity > 0 &&
        Number.isInteger(entry.quantity)
    )
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  // Solo se almacenan IDs de producto/variante y cantidades en localStorage.
  // Nunca se guardan datos personales del cliente en el almacenamiento local.
  const [rawItems, setRawItems] = useState<CartItem[]>(readInitialCart)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [lastOrderPreview, setLastOrderPreview] = useState<LocalOrderPreview | null>(null)
  const [catalogVersion, setCatalogVersion] = useState(0)
  const applyRemoteSettings = useStoreSettingsUpdater()

  const refreshCatalog = useCallback(async () => {
    const remote = await fetchRemoteCatalog()
    if (remote) {
      hydrateCatalogStore(remote.categories, remote.products)
      if (remote.settings) {
        applyRemoteSettings(remote.settings)
      }
      setCatalogVersion((v) => v + 1)
    }
  }, [applyRemoteSettings])

  useEffect(() => {
    void refreshCatalog()
  }, [refreshCatalog])

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(rawItems))
    } catch {
      // Silencioso si el navegador bloquea almacenamiento local
    }
  }, [rawItems])

  const showToast = useCallback((text: string) => {
    const id = Date.now()
    setToast({ id, text })
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current))
    }, 3200)
  }, [])

  const items = useMemo<CartItemResolved[]>(() => {
    const resolved: CartItemResolved[] = []
    for (const entry of rawItems) {
      const product = getProductById(entry.productId)
      if (!product || !product.isActive) continue
      const variant = getVariantById(product, entry.variantId)
      if (!variant || !variant.isActive) continue
      resolved.push({
        product,
        variant,
        quantity: entry.quantity,
        lineTotalCents: variant.priceCents * entry.quantity,
      })
    }
    return resolved
  }, [rawItems, catalogVersion])

  const totalUnits = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  )

  const subtotalCents = useMemo(
    () => items.reduce((acc, item) => acc + item.lineTotalCents, 0),
    [items]
  )

  const discountCents = 0
  const estimatedTotalCents = Math.max(0, subtotalCents - discountCents)

  const openDrawer = useCallback(() => setIsDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), [])

  const addItem = useCallback(
    (productId: string, variantId: string, quantity = 1) => {
      const safeQty = Math.max(1, Math.min(99, Math.floor(quantity)))
      const product = getProductById(productId)
      const variant = product ? getVariantById(product, variantId) : undefined
      if (!product || !variant) return

      setRawItems((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === productId && i.variantId === variantId
        )
        if (idx >= 0) {
          const next = [...prev]
          next[idx] = {
            ...next[idx],
            quantity: Math.min(99, next[idx].quantity + safeQty),
          }
          return next
        }
        return [...prev, { productId, variantId, quantity: safeQty }]
      })
      showToast(`${product.name} (${variant.label}) agregado al carrito.`)
    },
    [showToast]
  )

  const updateQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      setRawItems((prev) => {
        if (quantity <= 0) {
          return prev.filter(
            (i) => !(i.productId === productId && i.variantId === variantId)
          )
        }
        const safeQty = Math.min(99, Math.floor(quantity))
        return prev.map((i) =>
          i.productId === productId && i.variantId === variantId
            ? { ...i, quantity: safeQty }
            : i
        )
      })
    },
    []
  )

  const removeItem = useCallback(
    (productId: string, variantId: string) => {
      setRawItems((prev) =>
        prev.filter(
          (i) => !(i.productId === productId && i.variantId === variantId)
        )
      )
      showToast('Producto eliminado del carrito.')
    },
    [showToast]
  )

  const clearCart = useCallback(() => {
    setRawItems([])
  }, [])

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalUnits,
      subtotalCents,
      discountCents,
      estimatedTotalCents,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      toast,
      showToast,
      lastOrderPreview,
      setLastOrderPreview,
      catalogVersion,
      refreshCatalog,
    }),
    [
      items,
      totalUnits,
      subtotalCents,
      discountCents,
      estimatedTotalCents,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      toast,
      showToast,
      lastOrderPreview,
      catalogVersion,
      refreshCatalog,
    ]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart debe utilizarse dentro de CartProvider')
  }
  return ctx
}
