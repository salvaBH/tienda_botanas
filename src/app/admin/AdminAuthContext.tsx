import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { adminApi, type AdminUser } from './adminApi'

const TOKEN_KEY = 'mxt_admin_token_v1'
const USER_KEY = 'mxt_admin_user_v1'

interface AdminAuthContextValue {
  token: string | null
  user: AdminUser | null
  loading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  isSeller: boolean
  isOperatorOrAdmin: boolean
  login: (email: string, password: string) => Promise<AdminUser>
  logout: () => void
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null)

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  })
  const [user, setUser] = useState<AdminUser | null>(() => {
    try {
      const raw = sessionStorage.getItem(USER_KEY)
      return raw ? (JSON.parse(raw) as AdminUser) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState<boolean>(Boolean(token))

  const clearSession = useCallback(() => {
    setToken(null)
    setUser(null)
    try {
      sessionStorage.removeItem(TOKEN_KEY)
      sessionStorage.removeItem(USER_KEY)
    } catch {}
  }, [])

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }
    let active = true
    adminApi
      .me(token)
      .then((res) => {
        if (!active) return
        setUser(res.user)
        try {
          sessionStorage.setItem(USER_KEY, JSON.stringify(res.user))
        } catch {}
      })
      .catch(() => {
        if (!active) return
        clearSession()
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token, clearSession])

  const login = useCallback(async (email: string, password: string) => {
    const res = await adminApi.login(email, password)
    setToken(res.token)
    setUser(res.user)
    try {
      sessionStorage.setItem(TOKEN_KEY, res.token)
      sessionStorage.setItem(USER_KEY, JSON.stringify(res.user))
    } catch {}
    return res.user
  }, [])

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'admin',
      isSeller: user?.role === 'seller',
      isOperatorOrAdmin: user?.role === 'admin' || user?.role === 'operator',
      login,
      logout: clearSession,
    }),
    [token, user, loading, login, clearSession]
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) {
    throw new Error('useAdminAuth debe usarse dentro de AdminAuthProvider')
  }
  return ctx
}
