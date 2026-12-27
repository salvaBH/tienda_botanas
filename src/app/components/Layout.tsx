import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { Header } from './Header'
import { Footer } from './Footer'
import { CartDrawer } from './CartDrawer'
import { SeasonalSnowfall } from './SeasonalSnowfall'
import { useCart } from '../context/CartContext'
import { useStoreSettings } from '../context/StoreSettingsContext'

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Inicio',
  '/catalogo': 'Catálogo de productos',
  '/lista-precios': 'Lista de precios oficial',
  '/carrito': 'Carrito de compras',
  '/pedido': 'Registro de pedido',
  '/confirmacion': 'Confirmación de pedido',
  '/nosotros': 'Nosotros',
  '/contacto': 'Contacto',
  '/aviso-privacidad': 'Aviso de privacidad',
  '/terminos': 'Términos y condiciones',
}

export function Layout() {
  const { pathname } = useLocation()
  const { toast } = useCart()
  const settings = useStoreSettings()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    const section = ROUTE_TITLES[pathname]
    if (section) {
      document.title =
        pathname === '/'
          ? `${settings.appName} | ${settings.brandName}`
          : `${section} | ${settings.appName}`
    }
  }, [pathname, settings.appName, settings.brandName])

  if (settings.maintenanceMode) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#101010] px-6 text-center text-[#F5EFE3]">
        <img
          src={settings.logoUrl}
          alt={settings.brandName}
          className="h-20 w-20 rounded-full border border-[#C6A66B]/40 bg-[#1A1A1A] p-1.5 object-contain"
        />
        <p className="mt-6 text-xs uppercase tracking-[0.22em] text-[#C6A66B]">
          {settings.brandName}
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl text-[#F5EFE3]">
          Estamos preparando algo delicioso
        </h1>
        <p className="mt-3 max-w-md text-sm text-[#A3A3A3]">
          Nuestro portal se encuentra en mantenimiento temporal. Para pedidos urgentes contáctanos por WhatsApp al{' '}
          <strong className="text-[#C6A66B]">{settings.phoneDisplayRaw}</strong> o en{' '}
          <span className="text-[#C6A66B]">{settings.primaryEmail}</span>.
        </p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#101010] text-[#F5EFE3]">
      <SeasonalSnowfall />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />

      {/* Notificación visual */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 left-4 sm:left-6 z-40 max-w-[calc(100vw-2rem)] flex items-center gap-2.5 rounded-full border border-[#C6A66B]/50 bg-[#1A1A1A] px-5 py-3 text-xs font-medium text-[#F5EFE3] shadow-2xl"
        >
          <CheckCircle2 className="h-4 w-4 text-[#C6A66B] shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  )
}
