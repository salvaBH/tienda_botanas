import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { CatalogPage } from './pages/CatalogPage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { CartPage } from './pages/CartPage'
import { OrderPage } from './pages/OrderPage'
import { ConfirmationPage } from './pages/ConfirmationPage'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { TermsPage } from './pages/TermsPage'
import { PriceListPage } from './pages/PriceListPage'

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
    <CartProvider>
      <BrowserRouter>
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
      </BrowserRouter>
    </CartProvider>
  )
}
