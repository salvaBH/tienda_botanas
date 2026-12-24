import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { StoreSettingsProvider } from './context/StoreSettingsContext'
import { CartProvider } from './context/CartContext'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { CatalogPage } from './pages/CatalogPage'

// División de código por ruta (DT-03) para mantener ligera la carga inicial
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
)
const CartPage = lazy(() =>
  import('./pages/CartPage').then((m) => ({ default: m.CartPage }))
)
const OrderPage = lazy(() =>
  import('./pages/OrderPage').then((m) => ({ default: m.OrderPage }))
)
const ConfirmationPage = lazy(() =>
  import('./pages/ConfirmationPage').then((m) => ({ default: m.ConfirmationPage }))
)
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
)
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
)
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage }))
)
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((m) => ({ default: m.TermsPage }))
)
const PriceListPage = lazy(() =>
  import('./pages/PriceListPage').then((m) => ({ default: m.PriceListPage }))
)

function RouteLoader() {
  return (
    <div className="mx-auto flex min-h-[45vh] max-w-7xl items-center justify-center px-4">
      <div className="flex flex-col items-center gap-3 text-xs uppercase tracking-[0.2em] text-[#C6A66B]">
        <span className="h-7 w-7 animate-spin rounded-full border-2 border-[#C6A66B]/30 border-t-[#C6A66B]" />
        <span>Cargando...</span>
      </div>
    </div>
  )
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs uppercase tracking-[0.2em] text-[#C6A66B]">Error 404</p>
      <h1 className="mt-2 font-display text-4xl text-[#F5EFE3]">
        Página no encontrada
      </h1>
      <p className="mt-3 text-sm text-[#A3A3A3]">
        La ruta que buscas no existe o fue movida.
      </p>
      <Link
        to="/"
        className="mt-7 inline-flex items-center justify-center rounded-lg bg-[#C6A66B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#101010] hover:bg-[#DFC592]"
      >
        Volver al inicio
      </Link>
    </div>
  )
}

export function App() {
  return (
    <StoreSettingsProvider>
      <CartProvider>
        <BrowserRouter>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/catalogo" element={<CatalogPage />} />
                <Route path="/lista-precios" element={<PriceListPage />} />
                <Route path="/categoria/:slug" element={<CatalogPage />} />
                <Route path="/producto/:slug" element={<ProductDetailPage />} />
                <Route path="/carrito" element={<CartPage />} />
                <Route path="/pedido" element={<OrderPage />} />
                <Route path="/confirmacion" element={<ConfirmationPage />} />
                <Route path="/nosotros" element={<AboutPage />} />
                <Route path="/contacto" element={<ContactPage />} />
                <Route path="/aviso-privacidad" element={<PrivacyPage />} />
                <Route path="/terminos" element={<TermsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </CartProvider>
    </StoreSettingsProvider>
  )
}
