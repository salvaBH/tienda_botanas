import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'
import { AdminApiError } from '../adminApi'

export function AdminLoginPage() {
  const { isAuthenticated, isAdmin, isSeller, login } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [failedAttempts, setFailedAttempts] = useState(0)

  useEffect(() => {
    document.title = 'Acceso Administrativo | Tienda Mexicanitos'
    let meta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null
    const created = !meta
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'robots'
      document.head.appendChild(meta)
    }
    const prev = meta.content
    meta.content = 'noindex, nofollow'
    return () => {
      if (created && meta) meta.remove()
      else if (meta) meta.content = prev
    }
  }, [])

  const resolveLanding = (role: string, requested?: string) => {
    if (role === 'seller') {
      if (requested && (requested.startsWith('/admin/venta-directa') || requested.startsWith('/admin/pedidos'))) {
        return requested
      }
      return '/admin/venta-directa'
    }
    const dest = requested || '/admin/dashboard'
    if (role !== 'admin' && dest.startsWith('/admin/configuracion')) {
      return '/admin/dashboard'
    }
    return dest
  }

  if (isAuthenticated) {
    const rawDest = (location.state as { from?: string } | null)?.from
    const role = isAdmin ? 'admin' : isSeller ? 'seller' : 'operator'
    return <Navigate to={resolveLanding(role, rawDest)} replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!email.trim() || !password) {
      setError('Ingresa tu correo electrónico y contraseña.')
      return
    }
    setSubmitting(true)
    try {
      const loggedUser = await login(email.trim(), password)
      const rawDest = (location.state as { from?: string } | null)?.from
      navigate(resolveLanding(loggedUser.role, rawDest), { replace: true })
    } catch (err) {
      setFailedAttempts((c) => c + 1)
      if (err instanceof AdminApiError) {
        setError(err.message)
      } else {
        setError('No fue posible conectar con el servidor de autenticación.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#101010] px-4 py-12 text-[#F5EFE3]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <img
            src="/Mexicanitos_logo.png"
            alt="Mexicanitos de Autor"
            className="mx-auto h-16 w-16 rounded-full border border-[#C6A66B]/40 bg-[#1A1A1A] p-1 object-contain"
          />
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A66B]">
              Acceso exclusivo
            </p>
            <h1 className="mt-1 font-display text-3xl text-[#F5EFE3]">
              Panel Administrativo
            </h1>
            <p className="mt-1 text-xs text-[#A3A3A3]">
              Mexicanitos de Autor · Gestión de pedidos, catálogo y clientes
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#C6A66B]/25 bg-[#1A1A1A] p-6 sm:p-8 shadow-2xl space-y-5"
        >
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p>{error}</p>
                {failedAttempts >= 3 && (
                  <p className="mt-1 text-rose-300/80">
                    Por seguridad, tras varios intentos fallidos el servidor limita temporalmente el acceso.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block text-xs font-medium text-[#F5EFE3]">
              Correo electrónico
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@mexicanitos.mx"
              className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3.5 py-2.5 text-sm text-[#F5EFE3] placeholder:text-[#666] focus:border-[#C6A66B] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="block text-xs font-medium text-[#F5EFE3]">
              Contraseña
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3.5 py-2.5 text-sm text-[#F5EFE3] placeholder:text-[#666] focus:border-[#C6A66B] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#C6A66B] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#101010] transition hover:bg-[#DFC592] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {submitting ? 'Verificando acceso...' : 'Iniciar sesión'}
          </button>

          <div className="flex items-center gap-2 border-t border-[#C6A66B]/15 pt-4 text-[11px] text-[#A3A3A3]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#C6A66B]" />
            <span>
              Acceso restringido a personal autorizado. No existe registro público de cuentas.
            </span>
          </div>
        </form>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#A3A3A3] hover:text-[#C6A66B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a Tienda Mexicanitos
          </Link>
        </div>
      </div>
    </div>
  )
}
