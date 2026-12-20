import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { Header } from './Header'
import { Footer } from './Footer'
import { CartDrawer } from './CartDrawer'
import { SeasonalSnowfall } from './SeasonalSnowfall'
import { useCart } from '../context/CartContext'

export function Layout() {
  const { pathname } = useLocation()
  const { toast } = useCart()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])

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
