/// <reference path="../pb_data/types.d.ts" />

/**
 * Migración Catálogo Oficial 1 dic 2026 + 5 Familias + Estados Vigente / No-vigente / Futuras:
 * - Agrega `catalog_status` ("vigente" | "no_vigente" | "futura") a `products`.
 * - Amplía `availability_status` en `product_variants` para soportar "no_vigente" y "futura".
 * - Consolida las 6 categorías anteriores en las 5 familias oficiales:
 *     1. Nueces y Semillas
 *     2. Deshidratados
 *     3. Deshidratados Enchilados
 *     4. Gomitas (incluye dulces y enchiladas)
 *     5. Enchocolatados
 *   Desactiva `cat-gomitas-enchiladas` sin borrar historial.
 * - Marca 41 presentaciones retiradas (50 g, 150 g, 300 g, 350 g) como `no_vigente` (`is_active = false`).
 * - Normaliza las 107 variantes conservadas a los nombres oficiales de presentación dic 2026.
 * - Agrega las 17 variantes nuevas de la lista 1 dic 2026 (15 de 250 g + 2 Frascos nuevos).
 * - Marca Palomitas Gourmet y sus 3 tipos (Mantequilla, Caramelo, Mix) como `no_vigente`.
 * - Deja Caja Especial (4 frascos) y Nuez Pecana (con sus 5 variantes) ocultas con estado `futura`.
 * - Conserva Dulces de Dátil y Nuez como `vigente` sin sobreescribir configuración activa en producción.
 */
migrate((app) => {
  // 1. Esquema aditivo: catalog_status en products y nuevos valores en product_variants.availability_status
  const prodCol = app.findCollectionByNameOrId("products")
  if (prodCol && !prodCol.fields.getByName("catalog_status")) {
    prodCol.fields.add(
      new SelectField({
        name: "catalog_status",
        maxSelect: 1,
        values: ["vigente", "no_vigente", "futura"],
      })
    )
    app.save(prodCol)
  }

  const varCol = app.findCollectionByNameOrId("product_variants")
  if (varCol) {
    const availField = varCol.fields.getByName("availability_status")
    if (availField) {
      availField.values = [
        "available",
        "out_of_stock",
        "temporarily_unavailable",
        "no_vigente",
        "futura",
      ]
      app.save(varCol)
    }
  }

  // 2. Consolidar 5 Familias oficiales en categories (sin borrado físico)
  const findCatByCodeOrSlug = (codeId, slug) => {
    try {
      return app.findFirstRecordByFilter("categories", "code_id = {:c} || slug = {:s}", {
        c: codeId,
        s: slug,
      })
    } catch (_) {
      return null
    }
  }

  const catNueces = findCatByCodeOrSlug("cat-nueces-semillas", "nueces-y-semillas")
  const catDesh = findCatByCodeOrSlug("cat-deshidratados", "deshidratados")
  const catDeshEnch = findCatByCodeOrSlug("cat-deshidratados-enchilados", "deshidratados-enchilados")
  const catGomitas = findCatByCodeOrSlug("cat-gomitas", "gomitas")
  const catGomitasEnch = findCatByCodeOrSlug("cat-gomitas-enchiladas", "gomitas-enchiladas")
  const catChoco = findCatByCodeOrSlug("cat-enchocolatados", "enchocolatados")

  if (catNueces) {
    catNueces.set("display_order", 1)
    catNueces.set("is_active", true)
    app.save(catNueces)
  }
  if (catDesh) {
    catDesh.set("display_order", 2)
    catDesh.set("is_active", true)
    app.save(catDesh)
  }
  if (catDeshEnch) {
    catDeshEnch.set("display_order", 3)
    catDeshEnch.set("is_active", true)
    app.save(catDeshEnch)
  }
  if (catGomitas) {
    catGomitas.set("display_order", 4)
    catGomitas.set("is_active", true)
    catGomitas.set("short_tagline", "Gomitas dulces y enchiladas para compartir o regalar")
    catGomitas.set(
      "description",
      "Gomitas de frutas, de gota, aros de durazno y nuestras gomitas con toque enchilado de autor."
    )
    app.save(catGomitas)
  }
  if (catChoco) {
    catChoco.set("display_order", 5)
    catChoco.set("is_active", true)
    app.save(catChoco)
  }

  // Reasignar productos de Gomitas Enchiladas -> Gomitas y desactivar la categoría redundante
  if (catGomitas && catGomitasEnch) {
    try {
      const gomEnchProds = app.findRecordsByFilter(
        "products",
        "category_id = {:cid}",
        "popularity_rank",
        100,
        0,
        { cid: catGomitasEnch.id }
      )
      for (const p of gomEnchProds) {
        p.set("category_id", catGomitas.id)
        app.save(p)
      }
    } catch (_) {}

    catGomitasEnch.set("is_active", false)
    catGomitasEnch.set("display_order", 99)
    app.save(catGomitasEnch)
  }

  // 3. Lista oficial 1 dic 2026 para los 25 productos vigentes existentes
  const officialSpecs = [
    { code_id: "prod-cacahuate-artesanal", prefix: "MXT-NS01", frasco: [140, 7900], g100: 3000, g250: 7000, g500: 11500, kg1: 21500 },
    { code_id: "prod-cacahuate-japones", prefix: "MXT-NS02", frasco: [140, 8500], g100: 3500, g250: 8500, g500: 14000, kg1: 26500 },
    { code_id: "prod-cacahuate-morita", prefix: "MXT-NS03", frasco: [140, 8500], g100: 3500, g250: 8000, g500: 13500, kg1: 25500 },
    { code_id: "prod-almendra", prefix: "MXT-NS04", frasco: [140, 12500], g100: 7000, g250: 18900, g500: 29900, kg1: 59000 },
    { code_id: "prod-nuez-india", prefix: "MXT-NS05", frasco: [120, 12500], g100: 7500, g250: 19500, g500: 30000, kg1: 61000 },
    { code_id: "prod-pistache-salado", prefix: "MXT-NS06", frasco: [120, 13500], g100: 9000, g250: 22000, g500: 33900, kg1: 67900 },
    { code_id: "prod-pistache-enchilado", prefix: "MXT-NS07", frasco: [120, 12500], g100: 8000, g250: 26000, g500: 32000, kg1: 56500 },
    { code_id: "prod-seleccion-nueces", prefix: "MXT-NS08", frasco: [110, 16900], g100: 10000, g250: null, g500: 53900, kg1: 92000 },
    { code_id: "prod-arandanos-deshidratados", prefix: "MXT-DH01", frasco: [140, 8900], g100: 4000, g250: 10000, g500: 15500, kg1: 27500 },
    { code_id: "prod-aros-manzana", prefix: "MXT-DH02", frasco: [70, 8000], g100: 5500, g250: 13000, g500: 20000, kg1: 39000 },
    { code_id: "prod-fruta-mixta", prefix: "MXT-DH03", frasco: [140, 13500], g100: 8000, g250: 18500, g500: 30000, kg1: 54000 },
    { code_id: "prod-arandanos-enchilados", prefix: "MXT-DE01", frasco: [140, 9500], g100: 4500, g250: 11000, g500: 17000, kg1: 29000 },
    { code_id: "prod-mix-frutas-enchiladas", prefix: "MXT-DE02", frasco: [160, 15000], g100: 7000, g250: 16000, g500: 32000, kg1: 62000 },
    { code_id: "prod-mango-enchilado", prefix: "MXT-DE03", frasco: [180, 13000], g100: 6000, g250: 15000, g500: 23000, kg1: 38500 },
    { code_id: "prod-pina-enchilada", prefix: "MXT-DE04", frasco: [160, 13000], g100: 6500, g250: 16000, g500: 24500, kg1: 43000 },
    { code_id: "prod-fresa-enchilada", prefix: "MXT-DE05", frasco: [160, 15000], g100: 7900, g250: 22000, g500: 34500, kg1: 59000 },
    { code_id: "prod-gomitas-frutas", prefix: "MXT-GM01", frasco: [165, 8500], g100: 2500, g250: 7000, g500: 9000, kg1: 14000 },
    { code_id: "prod-gomitas-gota", prefix: "MXT-GM02", frasco: [165, 9000], g100: 3000, g250: 7000, g500: 11000, kg1: 20000 },
    { code_id: "prod-gomitas-aros-durazno", prefix: "MXT-GM03", frasco: [140, 8500], g100: 3000, g250: 8000, g500: 12500, kg1: 22000 },
    { code_id: "prod-gomitas-frutas-enchiladas", prefix: "MXT-GE01", frasco: [165, 9000], g100: 3500, g250: 8000, g500: 11500, kg1: 19000 },
    { code_id: "prod-gomitas-mango-enchiladas", prefix: "MXT-GE02", frasco: [165, 9000], g100: 3500, g250: 7500, g500: 11500, kg1: 19000 },
    { code_id: "prod-bombones-chocolate", prefix: "MXT-CH01", frasco: [60, 9500], g100: 4900, g250: 17500, g500: 24000, kg1: 44500 },
    { code_id: "prod-almendra-matcha", prefix: "MXT-CH02", frasco: [140, 19000], g100: 7900, g250: 30000, g500: 39500, kg1: 78500 },
    { code_id: "prod-grageas-chocolate", prefix: "MXT-CH03", frasco: [150, 15000], g100: 7500, g250: 21000, g500: 32000, kg1: 60000 },
    { code_id: "prod-pasa-chocolate-sin-azucar", prefix: "MXT-CH04", frasco: [150, 14000], g100: 6500, g250: 17000, g500: 25000, kg1: 45000 },
  ]

  const upsertVariant = (prodRec, spec) => {
    let existing = null
    try {
      existing = app.findFirstRecordByFilter("product_variants", "sku = {:sku}", { sku: spec.sku })
    } catch (_) {}
    if (existing) return existing

    const rec = new Record(varCol)
    rec.set("code_id", spec.code_id)
    rec.set("product_id", prodRec.id)
    rec.set("sku", spec.sku)
    rec.set("presentation", spec.presentation)
    rec.set("label", spec.label)
    rec.set("net_content", spec.net_content)
    rec.set("unit", spec.unit)
    rec.set("price_cents", spec.price_cents)
    rec.set("stock_quantity", 0)
    rec.set("reserved_quantity", 0)
    rec.set("minimum_stock", 0)
    rec.set("availability_status", spec.availability_status)
    rec.set("is_active", spec.is_active)
    app.save(rec)
    return rec
  }

  for (const row of officialSpecs) {
    let prodRec = null
    try {
      prodRec = app.findFirstRecordByFilter("products", "code_id = {:cid}", { cid: row.code_id })
    } catch (_) {}
    if (!prodRec) continue

    prodRec.set("catalog_status", "vigente")
    app.save(prodRec)

    const existingVars = app.findRecordsByFilter(
      "product_variants",
      "product_id = {:pid}",
      "price_cents",
      100,
      0,
      { pid: prodRec.id }
    )

    const seenSlots = { frasco: false, g100: false, g250: false, g500: false, kg1: false }

    for (const v of existingVars) {
      const presLower = v.getString("presentation").toLowerCase()
      const net = v.getFloat("net_content")
      const unit = v.getString("unit")

      if (presLower.includes("frasco") && row.frasco) {
        seenSlots.frasco = true
        v.set("presentation", "Frasco 6.7 oz")
        v.set("net_content", row.frasco[0])
        v.set("unit", "g")
        v.set("label", `Frasco 6.7 oz · ${row.frasco[0]} g`)
        v.set("price_cents", row.frasco[1])
        app.save(v)
      } else if (unit === "g" && net === 100 && row.g100 !== null) {
        seenSlots.g100 = true
        v.set("presentation", "Bolsa Medium")
        v.set("label", "Bolsa Medium · 100 g")
        v.set("price_cents", row.g100)
        app.save(v)
      } else if (unit === "g" && net === 250 && row.g250 !== null) {
        seenSlots.g250 = true
        v.set("presentation", "Bolsa Big 1")
        v.set("label", "Bolsa Big 1 · 250 g")
        v.set("price_cents", row.g250)
        app.save(v)
      } else if (unit === "g" && net === 500 && row.g500 !== null) {
        seenSlots.g500 = true
        v.set("presentation", "Bolsa Big 2")
        v.set("label", "Bolsa Big 2 · 500 g")
        v.set("price_cents", row.g500)
        app.save(v)
      } else if (unit === "kg" && net === 1 && row.kg1 !== null) {
        seenSlots.kg1 = true
        v.set("presentation", "Bolsa Big 3")
        v.set("label", "Bolsa Big 3 · 1 kg")
        v.set("price_cents", row.kg1)
        app.save(v)
      } else {
        // Presentación retirada (50 g, 150 g, 300 g, 350 g) -> No-vigente sin borrado físico
        v.set("availability_status", "no_vigente")
        v.set("is_active", false)
        app.save(v)
      }
    }

    // Crear variantes nuevas de la lista 1 dic 2026 si faltaban
    if (!seenSlots.frasco && row.frasco) {
      upsertVariant(prodRec, {
        code_id: `${row.code_id}-f${row.frasco[0]}`,
        sku: `${row.prefix}-F${row.frasco[0]}`,
        presentation: "Frasco 6.7 oz",
        label: `Frasco 6.7 oz · ${row.frasco[0]} g`,
        net_content: row.frasco[0],
        unit: "g",
        price_cents: row.frasco[1],
        availability_status: "available",
        is_active: true,
      })
    }
    if (!seenSlots.g250 && row.g250 !== null) {
      upsertVariant(prodRec, {
        code_id: `${row.code_id}-b250`,
        sku: `${row.prefix}-B250`,
        presentation: "Bolsa Big 1",
        label: "Bolsa Big 1 · 250 g",
        net_content: 250,
        unit: "g",
        price_cents: row.g250,
        availability_status: "available",
        is_active: true,
      })
    }
  }

  // 4. Palomitas Gourmet (3 tipos) -> No-vigentes (ocultas, historial preservado)
  try {
    const palomitas = app.findFirstRecordByFilter(
      "products",
      "code_id = 'prod-palomitas-gourmet' || slug = 'palomitas-gourmet'"
    )
    if (palomitas) {
      palomitas.set("catalog_status", "no_vigente")
      palomitas.set("is_active", false)
      palomitas.set("is_archived", false)
      app.save(palomitas)

      const popcornVariants = [
        {
          code_id: "prod-palomitas-mantequilla-40g",
          sku: "MXT-PL01-M40",
          presentation: "Bolsa Big 1",
          label: "Palomitas Mantequilla · 40 g",
          net_content: 40,
          unit: "g",
          price_cents: 3000,
          availability_status: "no_vigente",
          is_active: false,
        },
        {
          code_id: "prod-palomitas-caramelo-80g",
          sku: "MXT-PL02-C80",
          presentation: "Bolsa Big 1",
          label: "Palomitas Caramelo · 80 g",
          net_content: 80,
          unit: "g",
          price_cents: 6500,
          availability_status: "no_vigente",
          is_active: false,
        },
        {
          code_id: "prod-palomitas-mix-70g",
          sku: "MXT-PL03-X70",
          presentation: "Bolsa Big 1",
          label: "Palomitas Caramelo y Mantequilla · 70 g",
          net_content: 70,
          unit: "g",
          price_cents: 6000,
          availability_status: "no_vigente",
          is_active: false,
        },
      ]
      for (const pv of popcornVariants) {
        const rec = upsertVariant(palomitas, pv)
        rec.set("availability_status", "no_vigente")
        rec.set("is_active", false)
        app.save(rec)
      }
    }
  } catch (_) {}

  // 5. Caja Especial (4 frascos) -> Oculta con estado "futura"
  try {
    const caja = app.findFirstRecordByFilter(
      "products",
      "code_id = 'prod-caja-especial-4-frascos' || slug = 'caja-especial-4-frascos'"
    )
    if (caja) {
      caja.set("catalog_status", "futura")
      caja.set("is_active", false)
      app.save(caja)
    }
  } catch (_) {}

  // 6. Dulces de Dátil y Nuez -> Estado "vigente" (sin sobreescribir activación/precios existentes en prod)
  try {
    const datil = app.findFirstRecordByFilter(
      "products",
      "code_id = 'prod-dulces-datil-nuez' || slug = 'dulces-de-datil-y-nuez'"
    )
    if (datil) {
      datil.set("catalog_status", "vigente")
      app.save(datil)
    }
  } catch (_) {}

  // 7. Nuez Pecana (nueva en lista PDF dic 2026) -> Oculta con estado "futura" y sus 5 precios listos
  if (catNueces) {
    let pecana = null
    try {
      pecana = app.findFirstRecordByFilter(
        "products",
        "code_id = 'prod-nuez-pecana' || slug = 'nuez-pecana'"
      )
    } catch (_) {}

    if (!pecana) {
      pecana = new Record(prodCol)
      pecana.set("code_id", "prod-nuez-pecana")
      pecana.set("category_id", catNueces.id)
      pecana.set("name", "Nuez Pecana")
      pecana.set("slug", "nuez-pecana")
      pecana.set("short_description", "Nuez pecana selecta en presentaciones de frasco y bolsa.")
      pecana.set(
        "description",
        "Nuez pecana de selección oficial (Lista dic 2026). Oculta con estado Futuras en espera de fotografía oficial para publicación."
      )
      pecana.set("badge", "NUEVO")
      pecana.set("is_featured", false)
      pecana.set("is_new", true)
      pecana.set("popularity_rank", 18)
      pecana.set("has_official_photo", false)
      pecana.set("is_active", false)
      pecana.set("is_archived", false)
      pecana.set("catalog_status", "futura")
      app.save(pecana)
    }

    const pecanaVars = [
      { code_id: "prod-nuez-pecana-ns09-f120", sku: "MXT-NS09-F120", presentation: "Frasco 6.7 oz", label: "Frasco 6.7 oz · 120 g", net_content: 120, unit: "g", price_cents: 14000, availability_status: "futura", is_active: false },
      { code_id: "prod-nuez-pecana-ns09-m100", sku: "MXT-NS09-M100", presentation: "Bolsa Medium", label: "Bolsa Medium · 100 g", net_content: 100, unit: "g", price_cents: 10000, availability_status: "futura", is_active: false },
      { code_id: "prod-nuez-pecana-ns09-b250", sku: "MXT-NS09-B250", presentation: "Bolsa Big 1", label: "Bolsa Big 1 · 250 g", net_content: 250, unit: "g", price_cents: 24500, availability_status: "futura", is_active: false },
      { code_id: "prod-nuez-pecana-ns09-b500", sku: "MXT-NS09-B500", presentation: "Bolsa Big 2", label: "Bolsa Big 2 · 500 g", net_content: 500, unit: "g", price_cents: 35000, availability_status: "futura", is_active: false },
      { code_id: "prod-nuez-pecana-ns09-b1k", sku: "MXT-NS09-B1K", presentation: "Bolsa Big 3", label: "Bolsa Big 3 · 1 kg", net_content: 1, unit: "kg", price_cents: 75000, availability_status: "futura", is_active: false },
    ]
    for (const pv of pecanaVars) {
      upsertVariant(pecana, pv)
    }
  }

  // Asegurar que cualquier otro producto sin catalog_status quede en "vigente"
  try {
    const allProds = app.findRecordsByFilter("products", "catalog_status = ''", "created", 500, 0)
    for (const p of allProds) {
      p.set("catalog_status", "vigente")
      app.save(p)
    }
  } catch (_) {}
}, (app) => {
  // Rollback seguro sin eliminar historial de pedidos
  try {
    const pecana = app.findFirstRecordByFilter("products", "code_id = 'prod-nuez-pecana'")
    if (pecana) app.delete(pecana)
  } catch (_) {}
})
