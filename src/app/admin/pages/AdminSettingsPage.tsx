import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  FileText,
  History,
  Pencil,
  Save,
  ShieldAlert,
  Snowflake,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'
import { useStoreSettings, useStoreSettingsUpdater } from '../../context/StoreSettingsContext'
import {
  adminApi,
  formatDateMx,
  type AdminRole,
  type AdminTeamUser,
  type AuditLogEntry,
} from '../adminApi'
import type { StoreSettings } from '../../types/store'

export function AdminSettingsPage() {
  const { token, isAdmin } = useAdminAuth()
  const currentPublicSettings = useStoreSettings()
  const applyRemoteSettings = useStoreSettingsUpdater()

  const [tab, setTab] = useState<'general' | 'legal' | 'team' | 'audit'>('general')
  const [form, setForm] = useState<StoreSettings>(currentPublicSettings)
  const [users, setUsers] = useState<AdminTeamUser[]>([])
  const [logs, setLogs] = useState<AuditLogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  // Nuevo usuario del equipo
  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newRole, setNewRole] = useState<AdminRole>('operator')

  // Edición de usuario existente
  const [editingUserId, setEditingUserId] = useState<string | null>(null)
  const [editFullName, setEditFullName] = useState('')
  const [editRole, setEditRole] = useState<AdminRole>('operator')
  const [editPassword, setEditPassword] = useState('')

  const loadAll = useCallback(async () => {
    if (!token || !isAdmin) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const [setRes, usersRes, logsRes] = await Promise.all([
        adminApi.getSettings(token),
        adminApi.getUsers(token),
        adminApi.getAuditLogs(token),
      ])
      if (setRes.settings) {
        setForm((prev) => ({
          ...prev,
          ...setRes.settings,
          homeSections: {
            ...prev.homeSections,
            ...(setRes.settings?.homeSections || {}),
          },
        }))
      }
      setUsers(usersRes.users)
      setLogs(logsRes.logs)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando configuración.')
    } finally {
      setLoading(false)
    }
  }, [token, isAdmin])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-amber-500/35 bg-amber-500/10 p-6 text-center space-y-3">
        <ShieldAlert className="mx-auto h-8 w-8 text-amber-300" />
        <h1 className="font-display text-2xl text-[#F5EFE3]">Acceso solo para Administrador</h1>
        <p className="text-xs text-amber-200/90">
          Tu cuenta tiene rol de Operador. La configuración global de la tienda y la administración de usuarios están reservadas al rol Administrador.
        </p>
      </div>
    )
  }

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault()
    if (!token) return
    setSaving(true)
    setError(null)
    try {
      const digits = form.phoneDisplayRaw.replace(/\D/g, '')
      const payload: Partial<StoreSettings> = {
        ...form,
        whatsappNumberE164: digits.length === 10 ? `52${digits}` : form.whatsappNumberE164,
      }
      const res = await adminApi.updateSettings(token, payload)
      applyRemoteSettings(res.settings)
      setFeedback('Configuración guardada y reflejada en vivo en Tienda Mexicanitos.')
      const logsRes = await adminApi.getAuditLogs(token)
      setLogs(logsRes.logs)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la configuración.')
    } finally {
      setSaving(false)
    }
  }

  const handleCreateUser = async (e: FormEvent) => {
    e.preventDefault()
    if (!token) return
    setSaving(true)
    setError(null)
    try {
      await adminApi.createUser(token, {
        fullName: newName.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role: newRole,
      })
      setNewName('')
      setNewEmail('')
      setNewPassword('')
      setFeedback('Usuario administrativo creado correctamente.')
      const [uRes, lRes] = await Promise.all([
        adminApi.getUsers(token),
        adminApi.getAuditLogs(token),
      ])
      setUsers(uRes.users)
      setLogs(lRes.logs)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear el usuario.')
    } finally {
      setSaving(false)
    }
  }

  const startEditUser = (u: AdminTeamUser) => {
    setEditingUserId(u.id)
    setEditFullName(u.fullName)
    setEditRole(u.role)
    setEditPassword('')
    setError(null)
  }

  const cancelEditUser = () => {
    setEditingUserId(null)
    setEditFullName('')
    setEditPassword('')
  }

  const handleSaveEditUser = async (e: FormEvent, u: AdminTeamUser) => {
    e.preventDefault()
    if (!token) return
    const cleanName = editFullName.trim()
    if (!cleanName) {
      setError('El nombre completo no puede estar vacío.')
      return
    }
    if (editPassword && editPassword.length < 10) {
      setError('La nueva contraseña debe tener al menos 10 caracteres.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await adminApi.updateUser(token, u.id, {
        fullName: cleanName,
        role: editRole,
        ...(editPassword ? { password: editPassword } : {}),
      })
      setEditingUserId(null)
      setEditPassword('')
      setFeedback(`Usuario ${u.email} actualizado correctamente.`)
      const [uRes, lRes] = await Promise.all([
        adminApi.getUsers(token),
        adminApi.getAuditLogs(token),
      ])
      setUsers(uRes.users)
      setLogs(lRes.logs)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el usuario.')
    } finally {
      setSaving(false)
    }
  }

  const toggleUserActive = async (u: AdminTeamUser) => {
    if (!token) return
    try {
      await adminApi.updateUser(token, u.id, { isActive: !u.isActive })
      setFeedback(`Usuario ${u.email} ${!u.isActive ? 'activado' : 'desactivado'}.`)
      const uRes = await adminApi.getUsers(token)
      setUsers(uRes.users)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error actualizando usuario.')
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
          Solo Administrador · Cambios en vivo sin recompilar (DT-01)
        </p>
        <h1 className="mt-1 font-display text-3xl text-[#F5EFE3]">Configuración y Equipo</h1>
      </div>

      {feedback && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Cerrar">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Pestañas */}
      <div className="flex flex-wrap gap-2 border-b border-[#C6A66B]/15 pb-3">
        {[
          { id: 'general', label: 'Tienda y Temporada', icon: Snowflake },
          { id: 'legal', label: 'Aviso de Privacidad y Términos', icon: FileText },
          { id: 'team', label: 'Equipo y Roles', icon: Users },
          { id: 'audit', label: 'Bitácora de Auditoría', icon: History },
        ].map((t) => {
          const Icon = t.icon
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                tab === t.id
                  ? 'bg-[#C6A66B] text-[#101010]'
                  : 'border border-[#C6A66B]/20 bg-[#1A1A1A] text-[#A3A3A3] hover:text-[#F5EFE3]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          )
        })}
      </div>

      {loading ? (
        <p className="text-xs text-[#A3A3A3]">Cargando configuración...</p>
      ) : tab === 'general' ? (
        <form
          onSubmit={(e) => void handleSaveSettings(e)}
          className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-6 space-y-5 text-xs"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[#A3A3A3] mb-1">Nombre comercial</label>
              <input
                type="text"
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
              />
            </div>
            <div>
              <label className="block text-[#A3A3A3] mb-1">Teléfono / WhatsApp (10 dígitos)</label>
              <input
                type="text"
                value={form.phoneDisplayRaw}
                onChange={(e) => setForm({ ...form, phoneDisplayRaw: e.target.value })}
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
              />
            </div>
            <div>
              <label className="block text-[#A3A3A3] mb-1">Correo principal</label>
              <input
                type="email"
                value={form.primaryEmail}
                onChange={(e) => setForm({ ...form, primaryEmail: e.target.value })}
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
              />
            </div>
            <div>
              <label className="block text-[#A3A3A3] mb-1">Correo alternativo</label>
              <input
                type="email"
                value={form.secondaryEmail}
                onChange={(e) => setForm({ ...form, secondaryEmail: e.target.value })}
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
              />
            </div>
            <div>
              <label className="block text-[#A3A3A3] mb-1">Instagram</label>
              <input
                type="text"
                value={form.instagramHandle}
                onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })}
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
              />
            </div>
            <div>
              <label className="block text-[#A3A3A3] mb-1">Horarios de atención</label>
              <input
                type="text"
                value={form.businessHours || ''}
                onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
                placeholder="Ej. Lunes a Sábado de 9:00 a 19:00 h"
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[#A3A3A3] mb-1">Título principal (Hero)</label>
              <input
                type="text"
                value={form.heroTitle}
                onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[#A3A3A3] mb-1">Subtítulo comercial (Hero)</label>
              <textarea
                rows={2}
                value={form.heroSubtitle}
                onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[#A3A3A3] mb-1">Mensaje comercial de confirmación</label>
              <textarea
                rows={2}
                value={form.deliveryConfirmationMessage}
                onChange={(e) =>
                  setForm({ ...form, deliveryConfirmationMessage: e.target.value })
                }
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
              />
            </div>
            <div>
              <label className="block text-[#A3A3A3] mb-1">Efecto visual de temporada</label>
              <select
                aria-label="Efecto visual de temporada"
                value={form.seasonalEffect}
                onChange={(e) =>
                  setForm({ ...form, seasonalEffect: e.target.value as 'none' | 'snow' })
                }
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
              >
                <option value="snow">Nieve sutil de temporada (Activo)</option>
                <option value="none">Desactivado (Estándar)</option>
              </select>
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-amber-200 w-full">
                <input
                  type="checkbox"
                  checked={Boolean(form.maintenanceMode)}
                  onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
                />
                <span>Activar Modo Mantenimiento en tienda pública (/admin sigue activo)</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end border-t border-white/10 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A66B] px-5 py-2.5 text-xs font-semibold text-[#101010] hover:bg-[#DFC592] disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Guardando...' : 'Guardar configuración en vivo'}
            </button>
          </div>
        </form>
      ) : tab === 'legal' ? (
        <form
          onSubmit={(e) => void handleSaveSettings(e)}
          className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-6 space-y-5 text-xs"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[#A3A3A3] mb-1">Versión Aviso de Privacidad</label>
              <input
                type="text"
                value={form.privacyNoticeVersion || 'v1.0-borrador'}
                onChange={(e) => setForm({ ...form, privacyNoticeVersion: e.target.value })}
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-[#F5EFE3]">
                <input
                  type="checkbox"
                  checked={Boolean(form.privacyNoticeApproved)}
                  onChange={(e) => setForm({ ...form, privacyNoticeApproved: e.target.checked })}
                />
                Aviso de Privacidad aprobado por el propietario (quita cintillo borrador)
              </label>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[#A3A3A3] mb-1">
                Texto personalizado Aviso de Privacidad (vacío = usar plantilla base)
              </label>
              <textarea
                rows={5}
                value={form.privacyNoticeText || ''}
                onChange={(e) => setForm({ ...form, privacyNoticeText: e.target.value })}
                placeholder="Opcional: pega aquí el texto definitivo aprobado por tu asesoría legal..."
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] p-3 text-[#F5EFE3]"
              />
            </div>
            <div>
              <label className="block text-[#A3A3A3] mb-1">Versión Términos y Condiciones</label>
              <input
                type="text"
                value={form.termsVersion || 'v1.0-borrador'}
                onChange={(e) => setForm({ ...form, termsVersion: e.target.value })}
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-[#F5EFE3]">
                <input
                  type="checkbox"
                  checked={Boolean(form.termsApproved)}
                  onChange={(e) => setForm({ ...form, termsApproved: e.target.checked })}
                />
                Términos y Condiciones aprobados por el propietario
              </label>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[#A3A3A3] mb-1">
                Texto personalizado Términos y Condiciones (vacío = usar plantilla base)
              </label>
              <textarea
                rows={5}
                value={form.termsText || ''}
                onChange={(e) => setForm({ ...form, termsText: e.target.value })}
                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] p-3 text-[#F5EFE3]"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A66B] px-5 py-2.5 text-xs font-semibold text-[#101010] hover:bg-[#DFC592]"
            >
              <Save className="h-4 w-4" />
              Guardar textos legales
            </button>
          </div>
        </form>
      ) : tab === 'team' ? (
        <div className="grid gap-6 lg:grid-cols-3 text-xs">
          <form
            onSubmit={(e) => void handleCreateUser(e)}
            className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-5 space-y-3"
          >
            <h2 className="flex items-center gap-1.5 font-display text-lg text-[#F5EFE3]">
              <UserPlus className="h-4 w-4 text-[#C6A66B]" />
              Agregar integrante
            </h2>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nombre completo"
              className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
            />
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="correo@mexicanitos.mx"
              className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
            />
            <input
              type="password"
              required
              minLength={10}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Contraseña (mín. 10 caracteres)"
              className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
            />
            <select
              aria-label="Rol del integrante"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as AdminRole)}
              className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
            >
              <option value="operator">Operador (Pedidos, Catálogo y Clientes)</option>
              <option value="seller">Vendedor (Venta Directa y Pedidos)</option>
              <option value="admin">Administrador (Acceso Total)</option>
            </select>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-[#C6A66B] py-2 font-semibold text-[#101010] hover:bg-[#DFC592]"
            >
              Crear cuenta autorizada
            </button>
          </form>

          <div className="lg:col-span-2 rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-5 space-y-3">
            <h2 className="font-display text-lg text-[#F5EFE3]">
              Usuarios administrativos ({users.length})
            </h2>
            {!users.length ? (
              <p className="text-[#A3A3A3]">
                Aún no hay cuentas adicionales en `admin_users` (tu cuenta Superadmin de PocketBase siempre tiene acceso de Administrador).
              </p>
            ) : (
              <div className="space-y-2">
                {users.map((u) => {
                  const isEditing = editingUserId === u.id
                  return (
                    <div
                      key={u.id}
                      data-team-user-email={u.email}
                      className="rounded-xl border border-white/10 bg-[#121212] p-3"
                    >
                      {isEditing ? (
                        <form
                          onSubmit={(e) => void handleSaveEditUser(e, u)}
                          className="space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[11px] text-[#C6A66B] font-medium">
                              Editando usuario: <span className="text-[#F5EFE3]">{u.email}</span>
                            </p>
                          </div>
                          <div className="grid gap-2.5 sm:grid-cols-3">
                            <div>
                              <label className="mb-1 block text-[11px] text-[#A3A3A3]">
                                Nombre completo
                              </label>
                              <input
                                type="text"
                                required
                                aria-label="Editar nombre completo"
                                value={editFullName}
                                onChange={(e) => setEditFullName(e.target.value)}
                                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-1.5 text-xs text-[#F5EFE3]"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] text-[#A3A3A3]">Rol</label>
                              <select
                                aria-label="Editar rol"
                                value={editRole}
                                onChange={(e) => setEditRole(e.target.value as AdminRole)}
                                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-1.5 text-xs text-[#F5EFE3]"
                              >
                                <option value="operator">Operador</option>
                                <option value="seller">Vendedor</option>
                                <option value="admin">Administrador</option>
                              </select>
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] text-[#A3A3A3]">
                                Nueva contraseña (opcional)
                              </label>
                              <input
                                type="password"
                                minLength={10}
                                aria-label="Nueva contraseña opcional"
                                value={editPassword}
                                onChange={(e) => setEditPassword(e.target.value)}
                                placeholder="Dejar vacío para conservar"
                                className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-1.5 text-xs text-[#F5EFE3]"
                              />
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={cancelEditUser}
                              className="rounded-lg border border-white/15 px-3 py-1.5 text-[11px] text-[#A3A3A3] hover:text-[#F5EFE3]"
                            >
                              Cancelar
                            </button>
                            <button
                              type="submit"
                              disabled={saving}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A66B] px-3.5 py-1.5 text-[11px] font-semibold text-[#101010] hover:bg-[#DFC592] disabled:opacity-50"
                            >
                              <Save className="h-3 w-3" />
                              Guardar cambios
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold text-[#F5EFE3]">{u.fullName}</p>
                            <p className="text-[11px] text-[#A3A3A3]">
                              {u.email} · Rol:{' '}
                              <strong className="text-[#C6A66B]">
                                {u.role === 'admin'
                                  ? 'Administrador'
                                  : u.role === 'seller'
                                    ? 'Vendedor'
                                    : 'Operador'}
                              </strong>
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditUser(u)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#C6A66B]/35 bg-[#C6A66B]/10 px-3 py-1 text-[11px] text-[#DFC592] hover:bg-[#C6A66B]/20"
                            >
                              <Pencil className="h-3 w-3" />
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => void toggleUserActive(u)}
                              className={`rounded-lg border px-3 py-1 text-[11px] ${
                                u.isActive
                                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                                  : 'border-rose-500/40 bg-rose-500/15 text-rose-200'
                              }`}
                            >
                              {u.isActive
                                ? 'Activo (clic para pausar)'
                                : 'Desactivado (clic para activar)'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-5 space-y-3 text-xs">
          <h2 className="font-display text-lg text-[#F5EFE3]">
            Últimos movimientos administrativos ({logs.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10 text-[11px] text-[#A3A3A3]">
                  <th className="py-2 pr-3">Fecha</th>
                  <th className="py-2 pr-3">Usuario</th>
                  <th className="py-2 pr-3">Acción</th>
                  <th className="py-2">Resumen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 pr-3 whitespace-nowrap text-[#A3A3A3]">
                      {formatDateMx(l.created)}
                    </td>
                    <td className="py-2 pr-3 text-[#F5EFE3]">{l.actor}</td>
                    <td className="py-2 pr-3 font-mono text-[#C6A66B]">
                      {l.entityType}.{l.action}
                    </td>
                    <td className="py-2 text-[#D6CFC2]">{l.changeSummary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
