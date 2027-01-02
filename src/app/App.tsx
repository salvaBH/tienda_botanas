import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { StoreSettingsProvider } from './context/StoreSettingsContext'
import { CartProvider } from './context/CartContext'
import { AdminAuthProvider } from './admin/AdminAuthContext'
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
const ManageOrderPage = lazy(() =>
  import('./pages/ManageOrderPage').then((m) => ({ default: m.ManageOrderPage }))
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

// Panel Administrativo (Fase 3) cargado bajo demanda (cero peso en tienda pública)
const AdminLayout = lazy(() =>
  import('./admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
)
const AdminLoginPage = lazy(() =>
  import('./admin/pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
)
const AdminDashboardPage = lazy(() =>
  import('./admin/pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
)
const AdminOrdersPage = lazy(() =>
  import('./admin/pages/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
)
const AdminDirectSalePage = lazy(() =>
  import('./admin/pages/AdminDirectSalePage').then((m) => ({ default: m.AdminDirectSalePage }))
)
const AdminProductionEvPage = lazy(() =>
  import('./admin/pages/AdminProductionEvPage').then((m) => ({ default: m.AdminProductionEvPage }))
)
const AdminProductionPtPage = lazy(() =>
  import('./admin/pages/AdminProductionPtPage').then((m) => ({ default: m.AdminProductionPtPage }))
)
const AdminProductsPage = lazy(() =>
  import('./admin/pages/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
)
const AdminCategoriesPage = lazy(() =>
  import('./admin/pages/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
)
const AdminCustomersPage = lazy(() =>
  import('./admin/pages/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage }))
)
const AdminReportsPage = lazy(() =>
  import('./admin/pages/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage }))
)
const AdminSettingsPage = lazy(() =>
  import('./admin/pages/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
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
        <AdminAuthProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteLoader />}>
              <Routes>
                {/* Rutas del Panel Administrativo (aisladas del catálogo público) */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboardPage />} />
                  <Route path="venta-directa" element={<AdminDirectSalePage />} />
                  <Route path="pedidos" element={<AdminOrdersPage />} />
                  <Route path="produccion-ev" element={<AdminProductionEvPage />} />
                  <Route path="produccion-pt" element={<AdminProductionPtPage />} />
                  <Route path="productos" element={<AdminProductsPage />} />
                  <Route path="categorias" element={<AdminCategoriesPage />} />
                  <Route path="clientes" element={<AdminCustomersPage />} />
                  <Route path="reportes" element={<AdminReportsPage />} />
                  <Route path="configuracion" element={<AdminSettingsPage />} />
                </Route>

                {/* Rutas de la Tienda Pública */}
                <Route element={<Layout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/catalogo" element={<CatalogPage />} />
                  <Route path="/lista-precios" element={<PriceListPage />} />
                  <Route path="/categoria/:slug" element={<CatalogPage />} />
                  <Route path="/producto/:slug" element={<ProductDetailPage />} />
                  <Route path="/carrito" element={<CartPage />} />
                  <Route path="/pedido" element={<OrderPage />} />
                  <Route path="/confirmacion" element={<ConfirmationPage />} />
                  <Route path="/mi-pedido" element={<ManageOrderPage />} />
                  <Route path="/nosotros" element={<AboutPage />} />
                  <Route path="/contacto" element={<ContactPage />} />
                  <Route path="/aviso-privacidad" element={<PrivacyPage />} />
                  <Route path="/terminos" element={<TermsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AdminAuthProvider>
      </CartProvider>
    </StoreSettingsProvider>
  )
}
