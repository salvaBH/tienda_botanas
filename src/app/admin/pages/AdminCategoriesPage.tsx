import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import { Edit3, Plus, Save, Upload, X } from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'
import { adminApi, type AdminCategory } from '../adminApi'

export function AdminCategoriesPage() {
  const { token } = useAdminAuth()
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [editing, setEditing] = useState<Partial<AdminCategory> | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try {
      const res = await adminApi.getCatalog(token)
      setCategories(res.categories)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando categorías.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    void load()
  }, [load])

  const handleSave = async () => {
    if (!token || !editing?.name?.trim()) {
      setError('El nombre de la categoría es obligatorio.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      if (editing.id) {
        await adminApi.updateCategory(token, editing.id, editing)
        setFeedback(`Categoría "${editing.name}" actualizada.`)
      } else {
        await adminApi.createCategory(token, editing)
        setFeedback(`Categoría "${editing.name}" creada.`)
      }
      setEditing(null)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error guardando categoría.')
    } finally {
      setSaving(false)
    }
  }

  const handleUploadImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !token || !editing?.id) return
    setUploading(true)
    setError(null)
    try {
      const res = await adminApi.uploadCategoryImage(token, editing.id, file)
      setEditing((prev) => (prev ? { ...prev, imageUrl: res.imageUrl } : prev))
      setFeedback('Imagen de categoría subida a PocketBase Storage.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error subiendo imagen.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
            Estructura del catálogo
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#F5EFE3]">Categorías</h1>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: '',
              shortTagline: '',
              description: '',
              displayOrder: categories.length + 1,
              isActive: true,
              isFeatured: false,
            })
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A66B] px-4 py-2 text-xs font-semibold text-[#101010] hover:bg-[#DFC592]"
        >
          <Plus className="h-4 w-4" />
          Nueva categoría
        </button>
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p className="text-xs text-[#A3A3A3]">Cargando categorías...</p>
        ) : (
          categories.map((c) => (
            <div
              key={c.id}
              className="flex flex-col justify-between rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4 space-y-3"
            >
              <div className="flex items-start gap-3">
                {c.imageUrl ? (
                  <img
                    src={c.imageUrl}
                    alt={c.name}
                    className="h-14 w-14 rounded-xl border border-[#C6A66B]/25 object-cover bg-[#101010]"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/10 bg-[#101010] text-[10px] text-[#666]">
                    #{c.displayOrder}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg text-[#F5EFE3] truncate">{c.name}</h2>
                  <p className="text-[11px] text-[#A3A3A3] line-clamp-2">
                    {c.shortTagline || c.description || 'Sin descripción'}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-white/5 pt-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      c.isActive
                        ? 'bg-emerald-500/15 text-emerald-200'
                        : 'bg-white/10 text-[#A3A3A3]'
                    }`}
                  >
                    {c.isActive ? 'Activa' : 'Oculta'}
                  </span>
                  <span className="text-[10px] text-[#A3A3A3]">Orden #{c.displayOrder}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditing({ ...c })}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C6A66B]/30 px-2.5 py-1 text-[11px] text-[#DFC592] hover:bg-[#C6A66B]/15"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Editar
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-[#C6A66B]/30 bg-[#141414] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-[#F5EFE3]">
                {editing.id ? 'Editar categoría' : 'Nueva categoría'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} aria-label="Cerrar">
                <X className="h-5 w-5 text-[#A3A3A3]" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#A3A3A3] mb-1">Nombre *</label>
                <input
                  type="text"
                  value={editing.name || ''}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
                />
              </div>
              <div>
                <label className="block text-[#A3A3A3] mb-1">Subtítulo corto</label>
                <input
                  type="text"
                  value={editing.shortTagline || ''}
                  onChange={(e) => setEditing({ ...editing, shortTagline: e.target.value })}
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
                />
              </div>
              <div>
                <label className="block text-[#A3A3A3] mb-1">Descripción</label>
                <textarea
                  rows={2}
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
                />
              </div>
              <div>
                <label className="block text-[#A3A3A3] mb-1">Orden de aparición</label>
                <input
                  type="number"
                  value={editing.displayOrder ?? 1}
                  onChange={(e) =>
                    setEditing({ ...editing, displayOrder: parseInt(e.target.value, 10) || 1 })
                  }
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-[#F5EFE3]"
                />
              </div>
              {editing.id && (
                <div className="flex items-center justify-between rounded-lg border border-[#C6A66B]/20 bg-[#1A1A1A] p-3">
                  <span className="text-[#D6CFC2]">Imagen de categoría (Storage)</span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#C6A66B]/40 bg-[#C6A66B]/15 px-3 py-1.5 text-[#DFC592] hover:bg-[#C6A66B]/25">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Subiendo...' : 'Subir foto'}
                    <input
                      type="file"
                      accept="image/webp,image/jpeg,image/png"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => void handleUploadImage(e)}
                    />
                  </label>
                </div>
              )}
              <div className="flex gap-5 pt-1">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.isActive)}
                    onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  />
                  Activa en tienda
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.isFeatured)}
                    onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                  />
                  Categoría destacada
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs text-[#A3A3A3]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A66B] px-5 py-2 text-xs font-semibold text-[#101010] hover:bg-[#DFC592]"
              >
                <Save className="h-4 w-4" />
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
