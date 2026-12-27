/// <reference path="../pb_data/types.d.ts" />

/**
 * Migración DT-07: Precarga 3 borradores ocultos (`is_active = false`) para los productos
 * con foto WebP oficial lista pero precio comercial pendiente de definir por el propietario:
 * - Caja Especial (4 frascos)
 * - Dulces de Dátil y Nuez
 * - Palomitas Gourmet
 *
 * No aparecen en la tienda pública hasta que el administrador capture precios y los publique.
 */
migrate((app) => {
  let defaultCategory = null
  try {
    defaultCategory = app.findFirstRecordByFilter("categories", "slug = {:s}", {
      s: "nueces-y-semillas",
    })
  } catch (_) {}
  if (!defaultCategory) {
    try {
      const cats = app.findRecordsByFilter("categories", "id != ''", "display_order", 1, 0)
      if (cats.length > 0) defaultCategory = cats[0]
    } catch (_) {}
  }
  if (!defaultCategory) return

  const prodCol = app.findCollectionByNameOrId("products")
  const imgCol = app.findCollectionByNameOrId("product_images")

  const drafts = [
    {
      code_id: "prod-caja-especial-4-frascos",
      slug: "caja-especial-4-frascos",
      name: "Caja Especial (4 frascos)",
      short_description: "Borrador comercial (DT-07) — Selección de regalo con 4 frascos.",
      description:
        "Presentación especial de regalo con 4 frascos de Mexicanitos de Autor. Pendiente de definir precio oficial para publicación.",
      badge: "NUEVO",
      popularity_rank: 90,
      images: [
        {
          url: "/productos/caja-regalo-01.webp",
          alt: "Caja Especial con 4 frascos — Mexicanitos de Autor",
          primary: true,
        },
      ],
    },
    {
      code_id: "prod-dulces-datil-nuez",
      slug: "dulces-de-datil-y-nuez",
      name: "Dulces de Dátil y Nuez",
      short_description: "Borrador comercial (DT-07) — Bocados artesanales de dátil y nuez.",
      description:
        "Dulces artesanales de dátil y nuez en presentación de temporada y frasco. Pendiente de definir precios oficiales para publicación.",
      badge: "NUEVO",
      popularity_rank: 91,
      images: [
        {
          url: "/productos/dulce-nuez-datil-frasco.webp",
          alt: "Dulces de Dátil y Nuez en frasco — Mexicanitos de Autor",
          primary: true,
        },
        {
          url: "/productos/dulce-nuez-datil-arbolito.webp",
          alt: "Dulces de Dátil y Nuez presentación de temporada",
          primary: false,
        },
      ],
    },
    {
      code_id: "prod-palomitas-gourmet",
      slug: "palomitas-gourmet",
      name: "Palomitas Gourmet (Mix / Caramelo / Mantequilla)",
      short_description: "Borrador comercial (DT-07) — Palomitas gourmet en 3 sabores.",
      description:
        "Palomitas gourmet disponibles en sabor Mix, Caramelo y Mantequilla. Pendiente de definir presentaciones y precios oficiales.",
      badge: "NUEVO",
      popularity_rank: 92,
      images: [
        {
          url: "/productos/palomitas-mix.webp",
          alt: "Palomitas Gourmet Mix — Mexicanitos de Autor",
          primary: true,
        },
        {
          url: "/productos/palomitas-caramelo.webp",
          alt: "Palomitas Gourmet Caramelo — Mexicanitos de Autor",
          primary: false,
        },
        {
          url: "/productos/palomitas-mantequilla.webp",
          alt: "Palomitas Gourmet Mantequilla — Mexicanitos de Autor",
          primary: false,
        },
      ],
    },
  ]

  for (const d of drafts) {
    let existing = null
    try {
      existing = app.findFirstRecordByFilter("products", "slug = {:s}", { s: d.slug })
    } catch (_) {}
    if (existing) continue

    const prod = new Record(prodCol)
    prod.set("code_id", d.code_id)
    prod.set("category_id", defaultCategory.id)
    prod.set("name", d.name)
    prod.set("slug", d.slug)
    prod.set("short_description", d.short_description)
    prod.set("description", d.description)
    prod.set("badge", d.badge)
    prod.set("is_featured", false)
    prod.set("is_new", true)
    prod.set("popularity_rank", d.popularity_rank)
    prod.set("has_official_photo", true)
    prod.set("is_active", false)
    prod.set("is_archived", false)
    app.save(prod)

    d.images.forEach((im, idx) => {
      const imgRec = new Record(imgCol)
      imgRec.set("product_id", prod.id)
      imgRec.set("image_url", im.url)
      imgRec.set("alt_text", im.alt)
      imgRec.set("display_order", idx + 1)
      imgRec.set("is_primary", im.primary)
      app.save(imgRec)
    })
  }
}, (app) => {
  const slugs = ["caja-especial-4-frascos", "dulces-de-datil-y-nuez", "palomitas-gourmet"]
  for (const s of slugs) {
    try {
      const rec = app.findFirstRecordByFilter("products", "slug = {:s}", { s })
      if (rec) app.delete(rec)
    } catch (_) {}
  }
})
