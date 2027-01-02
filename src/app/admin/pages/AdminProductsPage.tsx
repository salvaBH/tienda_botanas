import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import {
  Archive,
  Download,
  Edit3,
  ImagePlus,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useAdminAuth } from '../AdminAuthContext'
import {
  adminApi,
  formatMxn,
  type AdminCategory,
  type AdminProduct,
  type AdminVariant,
} from '../adminApi'

const BADGE_OPTIONS = [
  '',
  'ESENCIAL',
  'CONSENTIDO',
  'FAVORITO',
  'FAVORITO***',
  'NUEVO',
  'RECIENTE',
  'DESTACADO DE LA SEMANA',
]

const PRESENTATION_OPTIONS = [
  'Frasco 6.7 oz',
  'Bolsa Medium',
  'Bolsa Big 1',
  'Bolsa Big 2',
  'Bolsa Big 3',
  'Bolsa Small',
  'Bolsa Big',
  'Bolsa Extra Big',
]

function emptyProduct(defaultCategoryId: string): Partial<AdminProduct> {
  return {
    name: '',
    slug: '',
    categoryId: defaultCategoryId,
    shortDescription: '',
    description: '',
    ingredients: '',
    allergens: '',
    nutritionalInformation: '',
    badge: '',
    isFeatured: false,
    isNew: true,
    popularityRank: 50,
    isActive: true,
    isArchived: false,
    catalogStatus: 'vigente',
    variants: [
      {
        sku: '',
        presentation: 'Bolsa Medium',
        label: 'Bolsa Medium · 100 g',
        netContent: 100,
        unit: 'g',
        priceCents: 6000,
        stockQuantity: 20,
        minimumStock: 5,
        availabilityStatus: 'available',
        isActive: true,
      },
    ],
  }
}

export function AdminProductsPage() {
  const { token, isAdmin } = useAdminAuth()
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const [q, setQ] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'active' | 'future' | 'no_vigente' | 'draft' | 'archived'
  >('all')

  // Editor modal
  const [editing, setEditing] = useState<Partial<AdminProduct> | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploadingImg, setUploadingImg] = useState(false)
  const [imgAlt, setImgAlt] = useState('')
  const [imgPrimary, setImgPrimary] = useState(true)

  // CSV Import modal
  const [csvOpen, setCsvOpen] = useState(false)
  const [csvText, setCsvText] = useState('sku,price_mxn,availability_status\n')
  const [csvPreview, setCsvPreview] = useState<{
    validCount?: number
    changedCount?: number
    errors: string[]
    preview: Array<{
      sku: string
      label: string
      oldPriceCents: number
      newPriceCents: number
      oldAvailability: string
      newAvailability: string
      changed: boolean
    }>
  } | null>(null)

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const res = await adminApi.getCatalog(token)
      setCategories(res.categories)
      setProducts(res.products)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando catálogo.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    void load()
  }, [load])

  const catNameById: Record<string, string> = {}
  categories.forEach((c) => {
    catNameById[c.id] = c.name
  })

  const filtered = products.filter((p) => {
    const cs = p.catalogStatus || 'vigente'
    if (catFilter !== 'all' && p.categoryId !== catFilter) return false
    if (statusFilter === 'active' && (!p.isActive || p.isArchived || cs !== 'vigente')) return false
    if (statusFilter === 'future' && (cs !== 'futura' || p.isArchived)) return false
    if (statusFilter === 'no_vigente' && (cs !== 'no_vigente' || p.isArchived)) return false
    if (statusFilter === 'draft' && (p.isActive || p.isArchived)) return false
    if (statusFilter === 'archived' && !p.isArchived) return false
    if (q.trim()) {
      const term = q.trim().toLowerCase()
      const hay = `${p.name} ${p.slug} ${p.badge} ${p.variants.map((v) => v.sku).join(' ')}`.toLowerCase()
      if (!hay.includes(term)) return false
    }
    return true
  })

  const openEdit = (prod: AdminProduct) => {
    setEditing({
      ...prod,
      variants: prod.variants.map((v) => ({ ...v })),
      images: prod.images.map((i) => ({ ...i })),
    })
    setImgAlt(prod.name)
    setError(null)
  }

  const handleSaveProduct = async () => {
    if (!token || !editing) return
    if (!editing.name?.trim() || !editing.categoryId) {
      setError('Nombre y categoría son obligatorios.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      if (editing.id) {
        await adminApi.updateProduct(token, editing.id, editing)
        setFeedback(`Producto "${editing.name}" actualizado correctamente.`)
      } else {
        const created = await adminApi.createProduct(token, editing)
        setFeedback(`Producto "${editing.name}" creado. Ya puedes subir fotografías en su ficha.`)
        const res = await adminApi.getCatalog(token)
        setCategories(res.categories)
        setProducts(res.products)
        const fresh = res.products.find((p) => p.id === created.id)
        if (fresh) {
          openEdit(fresh)
          return
        }
      }
      setEditing(null)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error guardando producto.')
    } finally {
      setSaving(false)
    }
  }

  const handleArchiveToggle = async (prod: AdminProduct) => {
    if (!token) return
    try {
      await adminApi.updateProduct(token, prod.id, {
        isArchived: !prod.isArchived,
        isActive: prod.isArchived ? false : false,
      })
      setFeedback(
        prod.isArchived
          ? `"${prod.name}" desarchivado (como borrador).`
          : `"${prod.name}" archivado de forma segura sin perder historial de pedidos.`
      )
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cambiando estado de archivo.')
    }
  }

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !token || !editing?.id) return
    setUploadingImg(true)
    setError(null)
    try {
      const res = await adminApi.uploadProductImage(
        token,
        editing.id,
        file,
        imgAlt.trim() || editing.name || 'Producto Mexicanitos',
        imgPrimary
      )
      setEditing((prev) =>
        prev ? { ...prev, images: [...(prev.images || []), res.image] } : prev
      )
      setFeedback('Fotografía subida a PocketBase Storage y vinculada al producto.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error subiendo imagen.')
    } finally {
      setUploadingImg(false)
      e.target.value = ''
    }
  }

  const handleDeleteImage = async (imageId: string) => {
    if (!token || !editing) return
    try {
      await adminApi.deleteProductImage(token, imageId)
      setEditing((prev) =>
        prev ? { ...prev, images: (prev.images || []).filter((im) => im.id !== imageId) } : prev
      )
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error eliminando imagen.')
    }
  }

  const updateVariantField = (idx: number, patch: Partial<AdminVariant>) => {
    setEditing((prev) => {
      if (!prev) return prev
      const next = [...(prev.variants || [])]
      next[idx] = { ...next[idx], ...patch }
      return { ...prev, variants: next }
    })
  }

  const addVariantRow = () => {
    setEditing((prev) => {
      if (!prev) return prev
      const idx = (prev.variants || []).length + 1
      const slugBase = (prev.slug || prev.name || 'PROD')
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '')
        .slice(0, 8)
      return {
        ...prev,
        variants: [
          ...(prev.variants || []),
          {
            sku: `MXT-${slugBase}-${idx}`,
            presentation: 'Bolsa Big 1',
            label: 'Bolsa Big 1 · 250 g',
            netContent: 250,
            unit: 'g',
            priceCents: 12000,
            stockQuantity: 10,
            minimumStock: 3,
            availabilityStatus: 'available',
            isActive: true,
          },
        ],
      }
    })
  }

  const handleExportCatalogCsv = () => {
    const lines = ['sku,producto,presentacion,price_mxn,availability_status']
    for (const p of products) {
      for (const v of p.variants) {
        lines.push(
          `"${v.sku}","${p.name.replace(/"/g, '""')}","${v.label.replace(/"/g, '""')}",${(
            v.priceCents / 100
          ).toFixed(2)},${v.availabilityStatus}`
        )
      }
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mexicanitos-catalogo-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const parseCsvRows = (raw: string) => {
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
    if (lines.length < 2) return []
    const headers = lines[0].split(',').map((h) => h.replace(/"/g, '').trim().toLowerCase())
    const skuIdx = headers.indexOf('sku')
    const priceIdx = headers.indexOf('price_mxn')
    const availIdx = headers.indexOf('availability_status')
    return lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim())
      return {
        sku: cols[skuIdx] || '',
        priceMxn: Number(cols[priceIdx]),
        availabilityStatus: cols[availIdx] || 'available',
      }
    })
  }

  const runCsvImport = async (dryRun: boolean) => {
    if (!token) return
    const rows = parseCsvRows(csvText)
    if (!rows.length) {
      setError('Agrega al menos una fila con columnas: sku,price_mxn,availability_status')
      return
    }
    setError(null)
    try {
      const res = await adminApi.importProductsCsv(token, rows, dryRun)
      setCsvPreview(res)
      if (!dryRun && res.errors.length === 0) {
        setFeedback(`Importación CSV aplicada: ${res.updatedCount} variante(s) actualizadas.`)
        setCsvOpen(false)
        await load()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error procesando CSV.')
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A66B]">
            Catálogo, variantes y almacenamiento nativo (DT-02)
          </p>
          <h1 className="mt-1 font-display text-3xl text-[#F5EFE3]">Productos</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={handleExportCatalogCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/30 bg-[#1A1A1A] px-3 py-2 text-xs text-[#DFC592] hover:bg-[#C6A66B]/10"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar CSV
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setCsvPreview(null)
              setCsvOpen(true)
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/30 bg-[#1A1A1A] px-3 py-2 text-xs text-[#F5EFE3] hover:bg-white/5"
          >
            <Upload className="h-3.5 w-3.5" />
            Importar CSV
          </button>
          <button
            type="button"
            onClick={() => setEditing(emptyProduct(categories[0]?.id || ''))}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A66B] px-4 py-2 text-xs font-semibold text-[#101010] hover:bg-[#DFC592]"
          >
            <Plus className="h-4 w-4" />
            Nuevo producto
          </button>
        </div>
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

      {/* Filtros */}
      <div className="grid gap-3 rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#A3A3A3]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar producto, SKU o etiqueta..."
            className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] py-2 pl-9 pr-3 text-xs text-[#F5EFE3]"
          />
        </div>
        <select
          aria-label="Filtrar por categoría"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
        >
          <option value="all">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrar por estado"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value as 'all' | 'active' | 'future' | 'no_vigente' | 'draft' | 'archived'
            )
          }
          className="rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
        >
          <option value="all">Todos ({products.length})</option>
          <option value="active">Publicados (Vigentes)</option>
          <option value="future">Futuras</option>
          <option value="no_vigente">No-vigentes</option>
          <option value="draft">Borradores / Ocultos</option>
          <option value="archived">Archivados</option>
        </select>
      </div>

      {/* Tabla de productos */}
      <div className="rounded-2xl border border-[#C6A66B]/20 bg-[#1A1A1A] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#C6A66B]/15 bg-[#141414] text-[11px] uppercase tracking-wider text-[#A3A3A3]">
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3">Familia</th>
                <th className="px-4 py-3 text-center">Variantes</th>
                <th className="px-4 py-3">Rango de precio</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#A3A3A3]">
                    Cargando productos...
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const thumb = p.images.find((i) => i.isPrimary)?.url || p.images[0]?.url
                  const activeVars = p.variants.filter(
                    (v) => v.isActive && v.availabilityStatus !== 'no_vigente' && v.availabilityStatus !== 'futura'
                  )
                  const retiredVarsCount = p.variants.filter(
                    (v) => v.availabilityStatus === 'no_vigente'
                  ).length
                  const pricePool = activeVars.length > 0 ? activeVars : p.variants
                  const prices = pricePool.map((v) => v.priceCents).filter((n) => n > 0)
                  const minP = prices.length ? Math.min(...prices) : 0
                  const maxP = prices.length ? Math.max(...prices) : 0
                  const cs = p.catalogStatus || 'vigente'
                  return (
                    <tr key={p.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={p.name}
                              className="h-11 w-11 rounded-lg border border-[#C6A66B]/25 object-cover bg-[#101010]"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-[#101010] text-[10px] text-[#666]">
                              Sin foto
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-[#F5EFE3]">{p.name}</p>
                            <div className="mt-0.5 flex flex-wrap gap-1.5">
                              {p.badge && (
                                <span className="rounded border border-[#C6A66B]/35 bg-[#C6A66B]/10 px-1.5 py-0.5 text-[9px] text-[#DFC592]">
                                  {p.badge}
                                </span>
                              )}
                              {p.isFeatured && (
                                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-[#F5EFE3]">
                                  Destacado
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#A3A3A3]">
                        {catNameById[p.categoryId] || '—'}
                      </td>
                      <td className="px-4 py-3 text-center text-[#F5EFE3]">
                        <div>{activeVars.length || p.variants.length}</div>
                        {retiredVarsCount > 0 && (
                          <div className="text-[10px] text-[#A3A3A3]">
                            +{retiredVarsCount} no-vig.
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#DFC592] whitespace-nowrap">
                        {prices.length === 0
                          ? 'Sin precio'
                          : minP === maxP
                            ? formatMxn(minP)
                            : `${formatMxn(minP)} – ${formatMxn(maxP)}`}
                      </td>
                      <td className="px-4 py-3">
                        {p.isArchived ? (
                          <span className="rounded-full border border-neutral-500/40 bg-neutral-700/40 px-2.5 py-0.5 text-[10px] text-neutral-300">
                            Archivado
                          </span>
                        ) : cs === 'futura' ? (
                          <span className="rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 text-[10px] text-sky-200">
                            Futuras
                          </span>
                        ) : cs === 'no_vigente' ? (
                          <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[10px] text-rose-200">
                            No-vigente
                          </span>
                        ) : p.isActive ? (
                          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] text-emerald-200">
                            Publicado
                          </span>
                        ) : (
                          <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] text-amber-200">
                            Vigente (Oculto)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#C6A66B]/30 px-2.5 py-1 text-[11px] text-[#DFC592] hover:bg-[#C6A66B]/15"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleArchiveToggle(p)}
                            title={p.isArchived ? 'Desarchivar' : 'Archivar producto'}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2 py-1 text-[11px] text-[#A3A3A3] hover:bg-white/5 hover:text-white"
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de creación / edición de producto + variantes + fotos Storage */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#C6A66B]/30 bg-[#141414] p-5 sm:p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-[#C6A66B]/15 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66B]">
                  {editing.id ? 'Editar producto' : 'Nuevo producto'}
                </p>
                <h2 className="font-display text-2xl text-[#F5EFE3]">
                  {editing.name || 'Producto sin título'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Cerrar editor"
                className="rounded-lg p-1.5 text-[#A3A3A3] hover:bg-white/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-[#A3A3A3] mb-1">Nombre *</label>
                <input
                  type="text"
                  value={editing.name || ''}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A3A3A3] mb-1">Categoría *</label>
                <select
                  value={editing.categoryId || ''}
                  onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#A3A3A3] mb-1">Etiqueta destacada</label>
                <select
                  value={editing.badge || ''}
                  onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                >
                  {BADGE_OPTIONS.map((b) => (
                    <option key={b || 'none'} value={b}>
                      {b || 'Sin etiqueta'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#A3A3A3] mb-1">
                  Orden de aparición (menor = primero)
                </label>
                <input
                  type="number"
                  value={editing.popularityRank ?? 50}
                  onChange={(e) =>
                    setEditing({ ...editing, popularityRank: parseInt(e.target.value, 10) || 50 })
                  }
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#A3A3A3] mb-1">Descripción corta</label>
                <input
                  type="text"
                  value={editing.shortDescription || ''}
                  onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#A3A3A3] mb-1">Descripción completa</label>
                <textarea
                  rows={2}
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A3A3A3] mb-1">Ingredientes</label>
                <input
                  type="text"
                  value={editing.ingredients || ''}
                  onChange={(e) => setEditing({ ...editing, ingredients: e.target.value })}
                  placeholder="Dejar vacío si pendiente de carga administrativa"
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A3A3A3] mb-1">Alérgenos</label>
                <input
                  type="text"
                  value={editing.allergens || ''}
                  onChange={(e) => setEditing({ ...editing, allergens: e.target.value })}
                  placeholder="Ej. Contiene nuez de árbol, puede contener trazas..."
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#A3A3A3] mb-1">Información nutrimental</label>
                <textarea
                  rows={2}
                  value={editing.nutritionalInformation || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, nutritionalInformation: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                />
              </div>

              <div className="sm:col-span-2 grid gap-4 sm:grid-cols-2 items-end pt-1">
                <div>
                  <label className="block text-xs text-[#A3A3A3] mb-1">
                    Estado comercial en catálogo
                  </label>
                  <select
                    aria-label="Estado comercial"
                    value={editing.catalogStatus || 'vigente'}
                    onChange={(e) => {
                      const nextStatus = e.target.value as AdminProduct['catalogStatus']
                      setEditing({
                        ...editing,
                        catalogStatus: nextStatus,
                        isActive: nextStatus === 'vigente' ? editing.isActive : false,
                      })
                    }}
                    className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-2 text-xs text-[#F5EFE3]"
                  >
                    <option value="vigente">Vigente</option>
                    <option value="futura">Futuras (Oculto)</option>
                    <option value="no_vigente">No-vigente (Oculto)</option>
                  </select>
                </div>

                <div className="flex flex-wrap gap-5 pb-1.5 text-xs">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      disabled={(editing.catalogStatus || 'vigente') !== 'vigente'}
                      checked={Boolean(editing.isActive)}
                      onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                    />
                    Publicado en tienda
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.isFeatured)}
                      onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                    />
                    Destacado en Inicio
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.isNew)}
                      onChange={(e) => setEditing({ ...editing, isNew: e.target.checked })}
                    />
                    Novedad
                  </label>
                </div>
              </div>
            </div>

            {/* Galería y subida nativa a PocketBase Storage (DT-02) */}
            {editing.id && (
              <section className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4 space-y-3">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C6A66B]">
                  <ImagePlus className="h-4 w-4" />
                  Galería de fotografías (PocketBase Storage · WebP/JPG/PNG máx. 5 MB)
                </h3>
                <div className="flex flex-wrap gap-3">
                  {(editing.images || []).map((im) => (
                    <div
                      key={im.id}
                      className="relative w-24 rounded-lg border border-[#C6A66B]/25 bg-[#101010] p-1"
                    >
                      <img
                        src={im.url}
                        alt={im.altText}
                        className="h-20 w-full rounded object-cover"
                      />
                      <div className="mt-1 flex items-center justify-between text-[9px] text-[#A3A3A3]">
                        <span>{im.isPrimary ? 'Principal' : 'Galería'}</span>
                        <button
                          type="button"
                          onClick={() => void handleDeleteImage(im.id)}
                          aria-label="Eliminar foto"
                          className="text-rose-300 hover:text-rose-200"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="grid gap-2 sm:grid-cols-3 items-center pt-1">
                  <input
                    type="text"
                    value={imgAlt}
                    onChange={(e) => setImgAlt(e.target.value)}
                    placeholder="Texto alternativo (SEO / accesibilidad)"
                    className="rounded-lg border border-[#C6A66B]/25 bg-[#101010] px-3 py-1.5 text-xs text-[#F5EFE3]"
                  />
                  <label className="flex items-center gap-2 text-xs text-[#D6CFC2]">
                    <input
                      type="checkbox"
                      checked={imgPrimary}
                      onChange={(e) => setImgPrimary(e.target.checked)}
                    />
                    Establecer como foto principal
                  </label>
                  <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#C6A66B]/40 bg-[#C6A66B]/15 px-3 py-1.5 text-xs font-medium text-[#DFC592] hover:bg-[#C6A66B]/25">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingImg ? 'Subiendo...' : 'Subir fotografía'}
                    <input
                      type="file"
                      accept="image/webp,image/jpeg,image/png"
                      className="hidden"
                      disabled={uploadingImg}
                      onChange={(e) => void handleImageUpload(e)}
                    />
                  </label>
                </div>
              </section>
            )}

            {/* Variantes y precios */}
            <section className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C6A66B]">
                  Presentaciones y precios exactos (MXN)
                </h3>
                <button
                  type="button"
                  onClick={addVariantRow}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C6A66B]/35 px-2.5 py-1 text-[11px] text-[#DFC592] hover:bg-[#C6A66B]/15"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Agregar variante
                </button>
              </div>
              <div className="space-y-2">
                {(editing.variants || []).map((v, idx) => (
                  <div
                    key={v.id || `new-${idx}`}
                    className="grid gap-2 rounded-lg border border-white/10 bg-[#121212] p-3 sm:grid-cols-6 text-xs"
                  >
                    <select
                      aria-label="Presentación"
                      value={v.presentation}
                      onChange={(e) => updateVariantField(idx, { presentation: e.target.value })}
                      className="rounded border border-[#C6A66B]/20 bg-[#1A1A1A] px-2 py-1.5 text-[#F5EFE3]"
                    >
                      {PRESENTATION_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      aria-label="Etiqueta"
                      value={v.label}
                      onChange={(e) => updateVariantField(idx, { label: e.target.value })}
                      placeholder="Etiqueta (ej. Bolsa Small 100 g)"
                      className="rounded border border-[#C6A66B]/20 bg-[#1A1A1A] px-2 py-1.5 text-[#F5EFE3]"
                    />
                    <input
                      type="text"
                      aria-label="SKU"
                      value={v.sku}
                      onChange={(e) => updateVariantField(idx, { sku: e.target.value })}
                      placeholder="SKU"
                      className="rounded border border-[#C6A66B]/20 bg-[#1A1A1A] px-2 py-1.5 font-mono text-[#F5EFE3]"
                    />
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      aria-label="Precio MXN"
                      value={(v.priceCents / 100).toFixed(2)}
                      onChange={(e) =>
                        updateVariantField(idx, {
                          priceCents: Math.max(0, Math.round((Number(e.target.value) || 0) * 100)),
                        })
                      }
                      className="rounded border border-[#C6A66B]/20 bg-[#1A1A1A] px-2 py-1.5 text-right text-[#DFC592]"
                    />
                    <select
                      aria-label="Disponibilidad"
                      value={v.availabilityStatus}
                      onChange={(e) => {
                        const nextAvail = e.target.value as AdminVariant['availabilityStatus']
                        updateVariantField(idx, {
                          availabilityStatus: nextAvail,
                          ...(nextAvail === 'no_vigente' || nextAvail === 'futura'
                            ? { isActive: false }
                            : {}),
                        })
                      }}
                      className="rounded border border-[#C6A66B]/20 bg-[#1A1A1A] px-2 py-1.5 text-[#F5EFE3]"
                    >
                      <option value="available">Disponible</option>
                      <option value="out_of_stock">Agotado</option>
                      <option value="temporarily_unavailable">Temporalmente no disp.</option>
                      <option value="no_vigente">No-vigente</option>
                      <option value="futura">Futuras</option>
                    </select>
                    <label className="flex items-center justify-center gap-1.5 text-[11px]">
                      <input
                        type="checkbox"
                        disabled={
                          v.availabilityStatus === 'no_vigente' ||
                          v.availabilityStatus === 'futura'
                        }
                        checked={v.isActive}
                        onChange={(e) => updateVariantField(idx, { isActive: e.target.checked })}
                      />
                      Activa
                    </label>
                  </div>
                ))}
              </div>
            </section>

            <div className="flex justify-end gap-2 border-t border-[#C6A66B]/15 pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs text-[#A3A3A3] hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveProduct()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A66B] px-5 py-2 text-xs font-semibold text-[#101010] hover:bg-[#DFC592] disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Guardando...' : 'Guardar producto'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Importación CSV con vista previa */}
      {csvOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#C6A66B]/30 bg-[#141414] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-[#F5EFE3]">
                Importación masiva de precios CSV
              </h2>
              <button type="button" onClick={() => setCsvOpen(false)} aria-label="Cerrar">
                <X className="h-5 w-5 text-[#A3A3A3]" />
              </button>
            </div>
            <p className="text-xs text-[#A3A3A3]">
              Pega filas con encabezado <code className="text-[#C6A66B]">sku,price_mxn,availability_status</code>. Primero validaremos los cambios antes de aplicarlos.
            </p>
            <textarea
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full rounded-lg border border-[#C6A66B]/25 bg-[#101010] p-3 font-mono text-xs text-[#F5EFE3]"
            />
            {csvPreview && (
              <div className="rounded-xl border border-[#C6A66B]/20 bg-[#1A1A1A] p-3 text-xs space-y-2">
                {csvPreview.errors.length > 0 ? (
                  <div className="text-rose-300 space-y-1">
                    <p className="font-semibold">Errores encontrados:</p>
                    {csvPreview.errors.map((er, i) => (
                      <p key={i}>• {er}</p>
                    ))}
                  </div>
                ) : (
                  <p className="text-emerald-300">
                    Validación exitosa: {csvPreview.validCount} fila(s) válidas,{' '}
                    {csvPreview.changedCount} cambio(s) por aplicar.
                  </p>
                )}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => void runCsvImport(true)}
                className="rounded-lg border border-[#C6A66B]/35 px-4 py-2 text-xs text-[#DFC592] hover:bg-[#C6A66B]/15"
              >
                1. Validar vista previa
              </button>
              <button
                type="button"
                disabled={!csvPreview || csvPreview.errors.length > 0}
                onClick={() => void runCsvImport(false)}
                className="rounded-lg bg-[#C6A66B] px-4 py-2 text-xs font-semibold text-[#101010] hover:bg-[#DFC592] disabled:opacity-40"
              >
                2. Aplicar cambios
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
