import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import {
  BarChart3,
  Boxes,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PackageCheck,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  X,
} from 'lucide-react'
import { useAdminAuth } from './AdminAuthContext'
import { ROLE_LABELS, type AdminRole } from './adminApi'
import { API_BASE } from '../services/apiClient'

const NAV_ITEMS: Array<{
  to: string
  label: string
  icon: typeof LayoutDashboard
  roles: AdminRole[]
}> = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'operator'] },
  { to: '/admin/venta-directa', label: 'Venta Directa', icon: Store, roles: ['admin', 'operator', 'seller'] },
  { to: '/admin/pedidos', label: 'Pedidos', icon: ShoppingBag, roles: ['admin', 'operator', 'seller'] },
  { to: '/admin/produccion-ev', label: 'Producción EV', icon: Boxes, roles: ['admin', 'operator'] },
  { to: '/admin/produccion-pt', label: 'Producción PT', icon: PackageCheck, roles: ['admin', 'operator'] },
  { to: '/admin/productos', label: 'Productos', icon: Package, roles: ['admin', 'operator'] },
  { to: '/admin/categorias', label: 'Categorías', icon: FolderTree, roles: ['admin', 'operator'] },
  { to: '/admin/clientes', label: 'Clientes y ARCO', icon: Users, roles: ['admin', 'operator'] },
  { to: '/admin/reportes', label: 'Reportes', icon: BarChart3, roles: ['admin', 'operator'] },
  { to: '/admin/configuracion', label: 'Configuración', icon: Settings, roles: ['admin'] },
]

export function AdminLayout() {
  const { isAuthenticated, loading, user, isSeller, logout } = useAdminAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  // SEO: bloquear indexación en todas las rutas /admin/* y actualizar título
  useEffect(() => {
    document.title = 'Panel Administrativo | Tienda Mexicanitos'
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null
    const created = !meta
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'robots'
      document.head.appendChild(meta)
    }
    const previous = meta.content
    meta.content = 'noindex, nofollow'
    return () => {
      if (created && meta) {
        meta.remove()
      } else if (meta) {
        meta.content = previous
      }
    }
  }, [location.pathname])

  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101010] text-[#F5EFE3]">
        <div className="flex flex-col items-center gap-3 text-xs uppercase tracking-[0.2em] text-[#C6A66B]">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#C6A66B]/30 border-t-[#C6A66B]" />
          <span>Verificando sesión administrativa...</span>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }

  // Si un Vendedor intenta abrir rutas exclusivas de Operador/Admin, redirigir a Venta Directa
  if (
    isSeller &&
    !location.pathname.startsWith('/admin/venta-directa') &&
    !location.pathname.startsWith('/admin/pedidos')
  ) {
    return <Navigate to="/admin/venta-directa" replace />
  }

  const isProdEnv =
    typeof window !== 'undefined' &&
    window.location.hostname === 'mexicanitos.mx' &&
    API_BASE.includes('api.mexicanitos.mx')

  const currentRole: AdminRole = user?.role || 'operator'

  return (
    <div className="flex min-h-screen bg-[#101010] text-[#F5EFE3]">
      {/* Overlay móvil */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#C6A66B]/20 bg-[#161616] transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#C6A66B]/15 px-5 py-4">
          <Link to={isSeller ? '/admin/venta-directa' : '/admin/dashboard'} className="flex items-center gap-3">
            <img
              src="/Mexicanitos_logo.png"
              alt="Mexicanitos de Autor"
              className="h-9 w-9 rounded-full border border-[#C6A66B]/40 object-contain bg-[#101010] p-0.5"
            />
            <div>
              <p className="font-display text-base leading-tight text-[#F5EFE3]">Mexicanitos</p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C6A66B]">
                {isSeller ? 'Portal Vendedor' : 'Panel Admin'}
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#A3A3A3] hover:bg-white/5 hover:text-[#F5EFE3] lg:hidden"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.filter((item) => item.roles.includes(currentRole)).map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'border border-[#C6A66B]/35 bg-[#C6A66B]/15 text-[#F5EFE3]'
                      : 'text-[#A3A3A3] hover:bg-white/5 hover:text-[#F5EFE3]'
                  }`
                }
              >
                <Icon className="h-4 w-4 text-[#C6A66B]" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-[#C6A66B]/15 p-4 space-y-2.5">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-lg border border-[#C6A66B]/30 px-3 py-2 text-xs font-medium text-[#C6A66B] transition hover:bg-[#C6A66B]/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Ver tienda pública
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Contenido principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#C6A66B]/15 bg-[#121212]/95 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#C6A66B]/25 p-2 text-[#F5EFE3] hover:bg-white/5 lg:hidden"
              aria-label="Abrir menú administrativo"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                isProdEnv
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isProdEnv ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              {isProdEnv ? 'Entorno: Producción' : 'Entorno: Desarrollo'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-[#F5EFE3]">{user?.fullName}</p>
              <p className="text-[11px] text-[#A3A3A3]">{user?.email}</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C6A66B]/40 bg-[#C6A66B]/15 px-2.5 py-1 text-[11px] font-semibold text-[#DFC592]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {ROLE_LABELS[currentRole]}
            </span>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
