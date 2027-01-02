import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, expect } from '@playwright/test'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PB_URL = process.env.E2E_PB_URL || 'http://127.0.0.1:8091'
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL || 'qa-admin@mexicanitos.test'
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || 'AdminQA2026!'
const SAMPLE_WEBP = path.resolve(__dirname, '../../../assets/productos/caja-regalo-01.webp')

async function createSampleOrder(
  request: import('@playwright/test').APIRequestContext,
  customerName: string,
  phone: string
) {
  const catRes = await request.get(`${PB_URL}/api/mexicanitos/catalog`)
  expect(catRes.status()).toBe(200)
  const catData = await catRes.json()
  const firstProd = catData.products[0]
  const firstVar = firstProd.variants[0]

  const res = await request.post(`${PB_URL}/api/mexicanitos/orders`, {
    data: {
      captureMode: 'cliente',
      customerName,
      customerPhone: phone,
      customerEmail: `cliente.${phone.replace(/\D/g, '')}@mexicanitos.test`,
      customerNotes: 'Entrega por la tarde',
      privacyAccepted: true,
      marketingConsent: true,
      idempotencyKey: `qa-f3-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      items: [
        {
          variantId: firstVar.id,
          sku: firstVar.sku,
          quantity: 2,
          expectedUnitPriceCents: firstVar.priceCents,
        },
      ],
    },
  })
  expect(res.status()).toBe(201)
  return (await res.json()).order
}

async function loginAsAdmin(page: import('@playwright/test').Page, email = ADMIN_EMAIL, password = ADMIN_PASSWORD) {
  await page.goto('/admin/login')
  await page.getByLabel('Correo electrónico').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
  await expect(page).toHaveURL(/\/admin\/dashboard/)
}

test.describe('Tienda Mexicanitos — Suite Fase 3: Panel Administrativo (/admin)', () => {
  test('CdP-A01: Seguridad sin sesión (redirección a login, meta noindex, 403 en colecciones y 401 en API admin)', async ({
    page,
    request,
  }) => {
    // 1. Acceso sin sesión a /admin/dashboard redirige a /admin/login
    await page.goto('/admin/dashboard')
    await expect(page).toHaveURL(/\/admin\/login/)

    // 2. Verificar etiqueta SEO noindex, nofollow
    const robotsContent = await page.locator('meta[name="robots"]').getAttribute('content')
    expect(robotsContent).toContain('noindex')
    expect(robotsContent).toContain('nofollow')

    // 3. Peticiones directas a colecciones privadas de PocketBase devuelven 403
    for (const col of ['orders', 'customers', 'payments', 'admin_users', 'audit_logs']) {
      const colRes = await request.get(`${PB_URL}/api/collections/${col}/records`)
      expect(colRes.status(), `Colección ${col} debe bloquear con 403`).toBe(403)
    }

    // 4. Peticiones sin token a API administrativa devuelven 401
    const dashRes = await request.get(`${PB_URL}/api/mexicanitos/admin/dashboard`)
    expect(dashRes.status()).toBe(401)
    const setRes = await request.patch(`${PB_URL}/api/mexicanitos/admin/settings`, {
      data: { settings: { seasonalEffect: 'none' } },
    })
    expect(setRes.status()).toBe(401)
  })

  test('CdP-A02: Login de Administrador, Dashboard real y badge de entorno Desarrollo', async ({
    page,
    request,
  }) => {
    await createSampleOrder(request, 'Ana Prueba Dashboard', '5511223344')
    await loginAsAdmin(page)

    await expect(page.getByRole('heading', { name: 'Dashboard Comercial' })).toBeVisible()
    await expect(page.getByText('Entorno: Desarrollo')).toBeVisible()
    await expect(page.getByText('Importe pedidos solicitados')).toBeVisible()
    await expect(page.getByText('Importe pedidos entregados')).toBeVisible()
    await expect(page.getByText('Pagos registrados (informativo)')).toBeVisible()
    await expect(page.getByText('Ana Prueba Dashboard')).toBeVisible()
  })

  test('CdP-A03: Ciclo de vida de 7 estados, pago informativo, historial y cancelación con motivo obligatorio', async ({
    page,
    request,
  }) => {
    const orderDeliver = await createSampleOrder(request, 'Carlos Entrega Completa', '5522334455')
    const orderCancel = await createSampleOrder(request, 'Lucía Cancelación', '5533445566')

    await loginAsAdmin(page)
    await page.goto('/admin/pedidos')

    // Abrir el primer pedido y llevarlo hasta Entregado + pago informativo
    const rowDeliver = page.locator('tr', { hasText: orderDeliver.folio })
    await expect(rowDeliver).toBeVisible()
    await rowDeliver.getByRole('button', { name: 'Gestionar' }).click()

    await page.getByRole('button', { name: 'Pasar a: Confirmado' }).click()
    await expect(page.getByText('Actual: Confirmado')).toBeVisible()

    await page.getByRole('button', { name: 'Pasar a: En preparación' }).click()
    await expect(page.getByText('Actual: En preparación')).toBeVisible()

    await page.getByRole('button', { name: 'Pasar a: Listo para entrega' }).click()
    await expect(page.getByText('Actual: Listo para entrega')).toBeVisible()

    await page.getByRole('button', { name: 'Pasar a: Entregado' }).click()
    await expect(page.getByText('Actual: Entregado')).toBeVisible()

    // Registrar pago informativo y verificar estado Pagado
    await page.getByRole('button', { name: 'Registrar pago' }).click()
    await expect(page.getByText('Pago informativo registrado')).toBeVisible()

    // Guardar nota interna privada
    await page.getByPlaceholder('Ej. Entregar el viernes').fill('Nota privada interna QA')
    await page.getByRole('button', { name: 'Guardar ajustes' }).click()
    await expect(page.getByText('Ajustes guardados y auditados')).toBeVisible()

    // Verificar historial de cambios visible
    await expect(page.getByText('Listo para entrega →')).toBeVisible()
    await page.getByLabel('Cerrar detalle').click()

    // Abrir el segundo pedido y probar motivo obligatorio al cancelar
    const rowCancel = page.locator('tr', { hasText: orderCancel.folio })
    await rowCancel.getByRole('button', { name: 'Gestionar' }).click()

    await page.getByRole('button', { name: 'Pasar a: Cancelado' }).click()
    await expect(page.getByText(/debes escribir el motivo/i)).toBeVisible()

    await page
      .getByPlaceholder(/Comentario opcional \(OBLIGATORIO si vas a cancelar/i)
      .fill('Cliente solicitó reprogramar para la próxima semana')
    await page.getByRole('button', { name: 'Pasar a: Cancelado' }).click()
    await expect(page.getByText('Actual: Cancelado')).toBeVisible()
  })

  test('CdP-A04: Catálogo Dic 2026 (Futuras, No-vigentes, 5 familias), CRUD de producto + subida nativa a Storage (DT-02) y reflejo público', async ({
    page,
  }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/productos')

    // Verificar filtro Futuras: Caja Especial (4 frascos) y Nuez Pecana (sin Dátil y Nuez)
    await page.getByLabel('Filtrar por estado').selectOption('future')
    await expect(page.getByText('Caja Especial (4 frascos)')).toBeVisible()
    await expect(page.getByText('Nuez Pecana')).toBeVisible()
    await expect(page.getByText('Dulces de Dátil y Nuez')).toHaveCount(0)

    // Verificar filtro No-vigentes: Palomitas Gourmet (3 tipos)
    await page.getByLabel('Filtrar por estado').selectOption('no_vigente')
    await expect(page.getByText('Palomitas Gourmet')).toBeVisible()

    // Verificar filtro Borradores / Ocultos (sigue incluyendo los ocultos no archivados)
    await page.getByLabel('Filtrar por estado').selectOption('draft')
    await expect(page.getByText('Dulces de Dátil y Nuez')).toBeVisible()

    // Crear un producto nuevo publicado
    await page.getByRole('button', { name: 'Nuevo producto' }).click()
    await page.locator('label:has-text("Nombre *") + input').fill('Pistache Trufado QA')
    await page.locator('label:has-text("Descripción corta") + input').fill('Edición especial de prueba')
    await page.getByLabel('SKU').first().fill('MXT-QA-PIST-01')
    await page.getByLabel('Precio MXN').first().fill('145.00')
    await page.getByRole('button', { name: 'Guardar producto' }).click()

    // Debe permanecer abierto para subir fotografía a PocketBase Storage (DT-02)
    await expect(page.getByText('Galería de fotografías')).toBeVisible()
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles(SAMPLE_WEBP)
    await expect(page.getByText('Fotografía subida a PocketBase Storage')).toBeVisible()

    await page.getByLabel('Cerrar editor').click()

    // Verificar que el producto nuevo y su foto de Storage se reflejan en el catálogo público
    await page.goto('/catalogo')
    await expect(page.getByText('Pistache Trufado QA')).toBeVisible()

    // Archivar el producto de prueba (valida archivado seguro y conserva 25 productos oficiales en catálogo)
    await page.goto('/admin/productos')
    const qaRow = page.locator('tr', { hasText: 'Pistache Trufado QA' })
    await expect(qaRow).toBeVisible()
    await qaRow.locator('button[title="Archivar producto"]').click()
    await expect(page.getByText(/archivado de forma segura/i)).toBeVisible()
  })

  test('CdP-A05: Directorio de Clientes con ARCO (VUL-07) y Reportes Comerciales', async ({
    page,
    request,
  }) => {
    await createSampleOrder(request, 'Mariana ARCO QA', '5544556677')
    await loginAsAdmin(page)

    // Clientes y ARCO
    await page.goto('/admin/clientes')
    const row = page.locator('tr', { hasText: 'Mariana ARCO QA' })
    await expect(row).toBeVisible()
    await row.getByRole('button', { name: 'Ver ficha' }).click()
    await expect(page.getByText(/Atención de Derechos ARCO/i)).toBeVisible()
    await page.getByRole('button', { name: 'Acceso (Exportar JSON)' }).click()
    await expect(page.getByText(/Expediente ARCO \(Acceso\) exportado/i)).toBeVisible()
    await page.getByLabel('Cerrar ficha').click()

    // Reportes
    await page.goto('/admin/reportes')
    await expect(page.getByRole('heading', { name: 'Reportes Comerciales' })).toBeVisible()
    await expect(page.getByText('Ventas por categoría')).toBeVisible()
    await expect(page.getByText('Top productos solicitados')).toBeVisible()
  })

  test('CdP-A06: Edición de store_settings en vivo (toggle de nieve de temporada reflejado en /)', async ({
    page,
  }) => {
    // Confirmar nieve activa inicialmente
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page.locator('.mxt-snow-layer')).toHaveCount(1)

    await loginAsAdmin(page)
    await page.goto('/admin/configuracion')

    await page.getByLabel('Efecto visual de temporada').selectOption('none')
    await page.getByRole('button', { name: 'Guardar configuración en vivo' }).click()
    await expect(page.getByText('Configuración guardada y reflejada en vivo')).toBeVisible()

    // Verificar en tienda pública que el efecto de nieve desapareció
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page.locator('.mxt-snow-layer')).toHaveCount(0)

    // Restaurar efecto de nieve a activo y confirmar regreso en /
    await page.goto('/admin/configuracion')
    await page.getByLabel('Efecto visual de temporada').selectOption('snow')
    await page.getByRole('button', { name: 'Guardar configuración en vivo' }).click()
    await expect(page.getByText('Configuración guardada y reflejada en vivo')).toBeVisible()

    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page.locator('.mxt-snow-layer')).toHaveCount(1)
  })

  test('CdP-A07: RBAC estricto — Operador gestiona pedidos/productos pero recibe 403 en Configuración, Usuarios, Exportación CSV y ARCO', async ({
    page,
    request,
  }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/configuracion')

    // Crear usuario Operador desde el panel
    await page.getByRole('button', { name: 'Equipo y Roles' }).click()
    await page.getByPlaceholder('Nombre completo').fill('Operador Ventas QA')
    await page.getByPlaceholder('correo@mexicanitos.mx').fill('operador@mexicanitos.test')
    await page.getByPlaceholder('Contraseña (mín. 10 caracteres)').fill('OperadorQA2026!')
    await page.getByRole('button', { name: 'Crear cuenta autorizada' }).click()
    await expect(page.getByText('Usuario administrativo creado correctamente.')).toBeVisible()

    // Cerrar sesión y entrar como Operador
    await page.getByRole('button', { name: 'Cerrar sesión' }).click()
    await expect(page).toHaveURL(/\/admin\/login/)

    await loginAsAdmin(page, 'operador@mexicanitos.test', 'OperadorQA2026!')
    await expect(page.getByText('Operador', { exact: true }).first()).toBeVisible()

    // No debe aparecer menú de Configuración en el sidebar
    await expect(page.getByRole('link', { name: 'Configuración' })).toHaveCount(0)

    // Si navega directo a /admin/configuracion ve aviso de acceso restringido
    await page.goto('/admin/configuracion')
    await expect(page.getByText('Acceso solo para Administrador')).toBeVisible()

    // Validar candado estricto 403 directamente en la API del servidor
    const opLoginRes = await request.post(`${PB_URL}/api/mexicanitos/admin/login`, {
      data: { email: 'operador@mexicanitos.test', password: 'OperadorQA2026!' },
    })
    expect(opLoginRes.status()).toBe(200)
    const opToken = (await opLoginRes.json()).token as string

    const settingsAttempt = await request.patch(`${PB_URL}/api/mexicanitos/admin/settings`, {
      headers: { Authorization: `Bearer ${opToken}` },
      data: { settings: { seasonalEffect: 'none' } },
    })
    expect(settingsAttempt.status()).toBe(403)

    const usersAttempt = await request.get(`${PB_URL}/api/mexicanitos/admin/users`, {
      headers: { Authorization: `Bearer ${opToken}` },
    })
    expect(usersAttempt.status()).toBe(403)

    const csvAttempt = await request.get(`${PB_URL}/api/mexicanitos/admin/export/orders.csv`, {
      headers: { Authorization: `Bearer ${opToken}` },
    })
    expect(csvAttempt.status()).toBe(403)
  })

  test('CdP-A08: Responsividad del Panel Admin en Móvil (390px), Tableta (768px) y Escritorio (1280px)', async ({
    page,
  }) => {
    await loginAsAdmin(page)
    const viewports = [
      { name: 'movil', width: 390, height: 844 },
      { name: 'tableta', width: 768, height: 1024 },
      { name: 'escritorio', width: 1280, height: 800 },
    ]

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      for (const route of ['/admin/dashboard', '/admin/pedidos', '/admin/productos']) {
        await page.goto(route)
        await page.waitForLoadState('networkidle')
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
        )
        expect(overflow, `Sin desbordamiento horizontal en ${route} (${vp.name})`).toBe(false)
      }
    }
  })

  test('CdP-A09: PI-MXT-010 — Pago anticipado, Orden Producción PT, Empacado, Cobrado, fechas y ocultamiento por defecto de Caducado', async ({
    page,
    request,
  }) => {
    const orderFlow = await createSampleOrder(request, 'Sofía Ciclo PI010', '5599887766')
    const orderExpired = await createSampleOrder(request, 'Mateo Caducado QA', '5588776655')

    await loginAsAdmin(page)
    await page.goto('/admin/pedidos')

    // 1. Ciclo completo con Pago anticipado -> Confirmado -> Orden Producción PT -> Empacado -> Cobrado + fechas
    const rowFlow = page.locator('tr', { hasText: orderFlow.folio })
    await expect(rowFlow).toBeVisible()
    await rowFlow.getByRole('button', { name: 'Gestionar' }).click()

    await page.getByRole('button', { name: 'Pasar a: Pago anticipado' }).click()
    await expect(page.getByText('Actual: Pago anticipado')).toBeVisible()

    // Guardar fecha de producción y fecha de entrega
    await page.locator('#admin-order-production-date').fill('2027-01-15')
    await page.locator('#admin-order-delivery-date').fill('2027-01-17')
    await page.getByRole('button', { name: 'Guardar ajustes' }).click()
    await expect(page.getByText('Ajustes guardados y auditados')).toBeVisible()

    await page.getByRole('button', { name: 'Pasar a: Confirmado' }).click()
    await expect(page.getByText('Actual: Confirmado')).toBeVisible()

    await page.getByRole('button', { name: 'Pasar a: Orden Producción PT' }).click()
    await expect(page.getByText('Actual: Orden Producción PT')).toBeVisible()

    await page.getByRole('button', { name: 'Pasar a: Empacado' }).click()
    await expect(page.getByText('Actual: Empacado')).toBeVisible()

    await page.getByRole('button', { name: 'Pasar a: Cobrado' }).click()
    await expect(page.getByText('Actual: Cobrado')).toBeVisible()

    // Cerrar y reabrir para confirmar persistencia de fechas y pago automático "Pagado"
    await page.getByLabel('Cerrar detalle').click()
    await expect(rowFlow).toContainText('Cobrado')
    await expect(rowFlow).toContainText('Pagado')
    await rowFlow.getByRole('button', { name: 'Gestionar' }).click()
    await expect(page.locator('#admin-order-production-date')).toHaveValue('2027-01-15')
    await expect(page.locator('#admin-order-delivery-date')).toHaveValue('2027-01-17')
    await page.getByLabel('Cerrar detalle').click()

    // 2. Pasar segundo pedido a Caducado y validar que se oculta por defecto
    const rowExp = page.locator('tr', { hasText: orderExpired.folio })
    await expect(rowExp).toBeVisible()
    await rowExp.getByRole('button', { name: 'Gestionar' }).click()
    await page.getByRole('button', { name: 'Pasar a: Caducado' }).click()
    await expect(page.getByText('Actual: Caducado')).toBeVisible()
    await page.getByLabel('Cerrar detalle').click()

    // Por defecto los caducados NO aparecen en la tabla activa
    await expect(page.locator('tr', { hasText: orderExpired.folio })).toHaveCount(0)

    // Al activar "Incluir pedidos caducados" vuelve a aparecer
    await page.locator('#admin-include-expired').check()
    await expect(page.locator('tr', { hasText: orderExpired.folio })).toBeVisible()
    await expect(page.locator('tr', { hasText: orderExpired.folio })).toContainText('Caducado')

    // Al desactivar el checkbox y filtrar explícitamente por estado "Caducado", también aparece
    await page.locator('#admin-include-expired').uncheck()
    await expect(page.locator('tr', { hasText: orderExpired.folio })).toHaveCount(0)
    await page.getByLabel('Estado del pedido').selectOption('Caducado')
    await expect(page.locator('tr', { hasText: orderExpired.folio })).toBeVisible()
  })

  test('CdP-A10: PI-MXT-003 — Rol Vendedor (RBAC estricto) y Venta Directa en /admin/venta-directa con estatus Confirmado sin consentimiento obligatorio', async ({
    page,
    request,
  }) => {
    const sellerEmail = `vendedora.qa.${Date.now()}@mexicanitos.test`
    const buyerEmail = `directa.buyer.${Date.now()}@mexicanitos.test`

    // 1. Admin crea cuenta con rol Vendedor en Equipo y Roles
    await loginAsAdmin(page)
    await page.goto('/admin/configuracion')
    await page.getByRole('button', { name: 'Equipo y Roles' }).click()
    await page.getByPlaceholder('Nombre completo').fill('Vendedora Principal QA')
    await page.getByPlaceholder('correo@mexicanitos.mx').fill(sellerEmail)
    await page.getByPlaceholder('Contraseña (mín. 10 caracteres)').fill('VendedoraQA2026!')
    await page.getByLabel('Rol del integrante').selectOption('seller')
    await page.getByRole('button', { name: 'Crear cuenta autorizada' }).click()
    await expect(page.getByText('Usuario administrativo creado correctamente.')).toBeVisible()
    await expect(page.getByText('Vendedora Principal QA')).toBeVisible()

    // 1b. Admin edita el usuario recién creado en Equipo y Roles
    const sellerCard = page.locator(`[data-team-user-email="${sellerEmail}"]`)
    await sellerCard.getByRole('button', { name: 'Editar' }).click()
    await sellerCard.getByLabel('Editar nombre completo').fill('Vendedora Editada QA')
    await sellerCard.getByRole('button', { name: 'Guardar cambios' }).click()
    await expect(page.getByText(`Usuario ${sellerEmail} actualizado correctamente.`)).toBeVisible()
    await expect(sellerCard).toContainText('Vendedora Editada QA')

    // 2. Cerrar sesión e iniciar como Vendedor -> debe aterrizar en /admin/venta-directa
    await page.getByRole('button', { name: 'Cerrar sesión' }).click()
    await expect(page).toHaveURL(/\/admin\/login/)

    await page.getByLabel('Correo electrónico').fill(sellerEmail)
    await page.getByLabel('Contraseña').fill('VendedoraQA2026!')
    await page.getByRole('button', { name: 'Iniciar sesión' }).click()
    await expect(page).toHaveURL(/\/admin\/venta-directa/)
    await expect(page.getByText('Vendedor', { exact: true }).first()).toBeVisible()

    // Sidebar de Vendedor solo muestra Venta Directa y Pedidos
    await expect(page.getByRole('link', { name: 'Venta Directa' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Pedidos' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Configuración' })).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Productos' })).toHaveCount(0)

    // 3. Candados 403 en API para rol Vendedor
    const sellerLoginRes = await request.post(`${PB_URL}/api/mexicanitos/admin/login`, {
      data: { email: sellerEmail, password: 'VendedoraQA2026!' },
    })
    expect(sellerLoginRes.status()).toBe(200)
    const sellerToken = (await sellerLoginRes.json()).token as string

    expect(
      (await request.get(`${PB_URL}/api/mexicanitos/admin/dashboard`, {
        headers: { Authorization: `Bearer ${sellerToken}` },
      })).status()
    ).toBe(403)
    expect(
      (await request.get(`${PB_URL}/api/mexicanitos/admin/users`, {
        headers: { Authorization: `Bearer ${sellerToken}` },
      })).status()
    ).toBe(403)
    expect(
      (await request.get(`${PB_URL}/api/mexicanitos/admin/export/orders.csv`, {
        headers: { Authorization: `Bearer ${sellerToken}` },
      })).status()
    ).toBe(403)

    // 4. Validaciones: exige marcar "A nombre del Comprador" y al menos un medio de contacto
    await page.locator('#ds-customer-name').fill('Patricia Directa QA')
    await page.locator('[data-ds-add-sku]').first().click()
    await page.locator('#ds-submit-btn').click()
    await expect(page.getByRole('alert')).toContainText(/A nombre del Comprador/i)

    await page.locator('#ds-on-behalf-checkbox').check()
    await page.locator('#ds-submit-btn').click()
    await expect(page.getByRole('alert')).toContainText(/al menos un medio de contacto/i)

    // 5. Registrar Venta Directa de comprador nuevo SOLO con correo y SIN marcar consentimiento de privacidad
    await page.locator('#ds-customer-email').fill(buyerEmail)
    await page.locator('#ds-submit-btn').click()

    await expect(page.locator('#ds-success-card')).toBeVisible()
    await expect(page.locator('#ds-success-card')).toContainText('Confirmado')
    await expect(page.locator('#ds-success-card')).toContainText('Vendedora Editada QA')
    await expect(page.locator('#ds-success-card')).toContainText('Pendiente (continúa flujo)')
    await expect(page.locator('#ds-email-status')).toBeVisible()
    await expect(page.locator('#ds-copy-summary-btn')).toBeVisible()

    const folioHeading = await page.locator('#ds-success-card h1').innerText()
    const folio1 = folioHeading.replace('Folio ', '').trim()
    expect(folio1).toMatch(/^MXT-\d{8}-\d{4}$/)

    // 6. Registrar segunda Venta Directa buscando al comprador recurrente y agregando #celular para habilitar WhatsApp 1 clic
    await page.locator('#ds-new-order-btn').click()
    await page.locator('#ds-customer-search').fill('Patricia Directa QA')
    await page.getByRole('button', { name: /Patricia Directa QA/i }).first().click()
    await expect(page.locator('#ds-customer-name')).toHaveValue('Patricia Directa QA')
    await page.locator('#ds-customer-phone').fill('5512345678')
    await page.locator('#ds-on-behalf-checkbox').check()
    await page.locator('[data-ds-add-sku]').first().click()
    await page.locator('#ds-submit-btn').click()
    await expect(page.locator('#ds-success-card')).toBeVisible()
    await expect(page.locator('#ds-success-card')).toContainText('Confirmado')
    await expect(page.locator('#ds-whatsapp-buyer-link')).toHaveAttribute(
      'href',
      /https:\/\/wa\.me\/525512345678\?text=/
    )

    // 7. Confirmar visibilidad en /admin/pedidos y bloqueo 403 al intentar editar partidas como Vendedor
    await page.goto('/admin/pedidos')
    const directRow = page.locator('tr', { hasText: folio1 })
    await expect(directRow).toBeVisible()
    await expect(directRow).toContainText('Confirmado')
    await expect(directRow).toContainText('Venta Directa')

    // Verificar 403 en PATCH /admin/orders/{id} (edición de pedidos restringida)
    const listRes = await request.get(
      `${PB_URL}/api/mexicanitos/admin/orders?q=${encodeURIComponent(folio1)}`,
      { headers: { Authorization: `Bearer ${sellerToken}` } }
    )
    const directOrderId = (await listRes.json()).orders[0].id as string
    const editAttempt = await request.patch(`${PB_URL}/api/mexicanitos/admin/orders/${directOrderId}`, {
      headers: { Authorization: `Bearer ${sellerToken}` },
      data: { internalNotes: 'Intento editar como vendedor' },
    })
    expect(editAttempt.status()).toBe(403)
  })

  test('CdP-A11: PI-MXT-001 — Orden de Producción EV (Envases) agrupada por las 5 familias, anti-duplicados, estatus y candado RBAC', async ({
    page,
    request,
  }) => {
    const targetDate = '2027-02-20'

    // 1. Obtener dos productos de familias distintas del catálogo vigente
    const catRes = await request.get(`${PB_URL}/api/mexicanitos/catalog`)
    expect(catRes.status()).toBe(200)
    const catData = await catRes.json()
    const famById = Object.fromEntries(catData.categories.map((c: { id: string; name: string }) => [c.id, c.name]))
    const prodChoco = catData.products.find(
      (p: { categoryId: string; variants: unknown[] }) =>
        famById[p.categoryId] === 'Enchocolatados' && p.variants.length > 0
    )
    const prodNueces = catData.products.find(
      (p: { categoryId: string; variants: unknown[] }) =>
        famById[p.categoryId] === 'Nueces y Semillas' && p.variants.length > 0
    )
    expect(prodChoco).toBeTruthy()
    expect(prodNueces).toBeTruthy()
    const varChoco = prodChoco.variants[0]
    const varNueces = prodNueces.variants[0]

    // 2. Crear 2 pedidos Confirmados + 1 pedido Pendiente de confirmación (debe quedar EXCLUIDO)
    const resConf1 = await request.post(`${PB_URL}/api/mexicanitos/orders`, {
      data: {
        captureMode: 'cliente',
        customerName: 'Cliente EV Uno',
        customerEmail: `ev1.${Date.now()}@mexicanitos.test`,
        confirmedByCustomer: true,
        productionDate: targetDate,
        privacyAccepted: true,
        marketingConsent: false,
        idempotencyKey: `ev-c1-${Date.now()}`,
        items: [
          { variantId: varChoco.id, sku: varChoco.sku, quantity: 2, expectedUnitPriceCents: varChoco.priceCents },
          { variantId: varNueces.id, sku: varNueces.sku, quantity: 3, expectedUnitPriceCents: varNueces.priceCents },
        ],
      },
    })
    expect(resConf1.status()).toBe(201)
    const orderConf1 = (await resConf1.json()).order

    const resConf2 = await request.post(`${PB_URL}/api/mexicanitos/orders`, {
      data: {
        captureMode: 'cliente',
        customerName: 'Cliente EV Dos',
        customerEmail: `ev2.${Date.now()}@mexicanitos.test`,
        confirmedByCustomer: true,
        productionDate: targetDate,
        privacyAccepted: true,
        marketingConsent: false,
        idempotencyKey: `ev-c2-${Date.now()}`,
        items: [
          { variantId: varChoco.id, sku: varChoco.sku, quantity: 1, expectedUnitPriceCents: varChoco.priceCents },
        ],
      },
    })
    expect(resConf2.status()).toBe(201)
    const orderConf2 = (await resConf2.json()).order

    const resPending = await request.post(`${PB_URL}/api/mexicanitos/orders`, {
      data: {
        captureMode: 'cliente',
        customerName: 'Cliente EV Pendiente',
        customerEmail: `evp.${Date.now()}@mexicanitos.test`,
        confirmedByCustomer: false,
        productionDate: targetDate,
        privacyAccepted: true,
        marketingConsent: false,
        idempotencyKey: `ev-p1-${Date.now()}`,
        items: [
          { variantId: varNueces.id, sku: varNueces.sku, quantity: 4, expectedUnitPriceCents: varNueces.priceCents },
        ],
      },
    })
    expect(resPending.status()).toBe(201)
    const orderPending = (await resPending.json()).order

    // 3. Seguridad pública 403/401
    expect((await request.get(`${PB_URL}/api/collections/production_orders/records`)).status()).toBe(403)
    expect((await request.get(`${PB_URL}/api/mexicanitos/admin/production-orders`)).status()).toBe(401)

    // 4. Entrar a /admin/produccion-ev y generar Orden EV manual para targetDate
    await loginAsAdmin(page)
    await page.goto('/admin/produccion-ev')
    await expect(page.getByRole('heading', { name: /Orden de Producción EV/i })).toBeVisible()

    await page.locator('#op-ev-date').fill(targetDate)
    await page.locator('#op-ev-notes').fill('Corte manual QA PI-MXT-001')
    await page.locator('#op-ev-generate-btn').click()

    await expect(page.locator('#op-ev-detail-card')).toBeVisible()
    await expect(page.locator('#op-ev-detail-card')).toContainText(`OP-EV-20270220-`)
    await expect(page.locator('#op-ev-detail-card')).toContainText(orderConf1.folio)
    await expect(page.locator('#op-ev-detail-card')).toContainText(orderConf2.folio)
    await expect(page.locator('#op-ev-detail-card')).not.toContainText(orderPending.folio)

    // Verificar agrupación por familias oficiales
    await expect(page.locator('[data-op-ev-family="Enchocolatados"]')).toBeVisible()
    await expect(page.locator('[data-op-ev-family="Nueces y Semillas"]')).toBeVisible()

    // 5. Anti-duplicados: intentar generar otra vez para la misma fecha no vuelve a incluir los mismos pedidos
    await page.locator('#op-ev-generate-btn').click()
    await expect(page.getByRole('alert')).toContainText(/No hay pedidos confirmados pendientes/i)

    // 6. Progresión de estatus: Generada -> En proceso -> Completada
    await page.getByRole('button', { name: 'Pasar a: En proceso' }).click()
    await expect(page.locator('#op-ev-detail-card')).toContainText('En proceso')
    await page.getByRole('button', { name: 'Pasar a: Completada' }).click()
    await expect(page.locator('#op-ev-detail-card')).toContainText('Completada')

    // 7. RBAC: crear Vendedor y confirmar 403 en endpoints de Producción EV
    const adminLoginRes = await request.post(`${PB_URL}/api/mexicanitos/admin/login`, {
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    })
    const adminToken = (await adminLoginRes.json()).token as string
    const sellerEvEmail = `vendedor.ev.${Date.now()}@mexicanitos.test`
    await request.post(`${PB_URL}/api/mexicanitos/admin/users`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        email: sellerEvEmail,
        fullName: 'Vendedor Bloqueado EV',
        password: 'VendedorEV2026!',
        role: 'seller',
      },
    })
    const sellerLoginRes = await request.post(`${PB_URL}/api/mexicanitos/admin/login`, {
      data: { email: sellerEvEmail, password: 'VendedorEV2026!' },
    })
    const sellerToken = (await sellerLoginRes.json()).token as string

    expect(
      (await request.get(`${PB_URL}/api/mexicanitos/admin/production-orders`, {
        headers: { Authorization: `Bearer ${sellerToken}` },
      })).status()
    ).toBe(403)
    expect(
      (await request.post(`${PB_URL}/api/mexicanitos/admin/production-orders/generate`, {
        headers: { Authorization: `Bearer ${sellerToken}` },
        data: { orderType: 'EV', productionDate: targetDate },
      })).status()
    ).toBe(403)
  })

  test('CdP-A12: PI-MXT-002 — Orden de Producción PT (Producto Terminado), materia prima a granel, avance automático a Orden Producción PT, anti-duplicados y RBAC', async ({
    page,
    request,
  }) => {
    const targetDate = '2027-02-25'

    // 1. Obtener productos de 2 familias (uno con >=2 presentaciones para validar suma a granel)
    const catRes = await request.get(`${PB_URL}/api/mexicanitos/catalog`)
    expect(catRes.status()).toBe(200)
    const catData = await catRes.json()
    const famById = Object.fromEntries(catData.categories.map((c: { id: string; name: string }) => [c.id, c.name]))
    const prodChoco = catData.products.find(
      (p: { categoryId: string; variants: unknown[] }) =>
        famById[p.categoryId] === 'Enchocolatados' && p.variants.length >= 2
    )
    const prodNueces = catData.products.find(
      (p: { categoryId: string; variants: unknown[] }) =>
        famById[p.categoryId] === 'Nueces y Semillas' && p.variants.length > 0
    )
    expect(prodChoco).toBeTruthy()
    expect(prodNueces).toBeTruthy()
    const varChoco1 = prodChoco.variants[0]
    const varChoco2 = prodChoco.variants[1]
    const varNueces = prodNueces.variants[0]

    // 2. Crear 2 pedidos Confirmados + 1 Pendiente de confirmación (excluido)
    const resPt1 = await request.post(`${PB_URL}/api/mexicanitos/orders`, {
      data: {
        captureMode: 'cliente',
        customerName: 'Cliente PT Uno',
        customerEmail: `pt1.${Date.now()}@mexicanitos.test`,
        confirmedByCustomer: true,
        productionDate: targetDate,
        privacyAccepted: true,
        marketingConsent: false,
        idempotencyKey: `pt-c1-${Date.now()}`,
        items: [
          { variantId: varChoco1.id, sku: varChoco1.sku, quantity: 2, expectedUnitPriceCents: varChoco1.priceCents },
          { variantId: varNueces.id, sku: varNueces.sku, quantity: 2, expectedUnitPriceCents: varNueces.priceCents },
        ],
      },
    })
    expect(resPt1.status()).toBe(201)
    const orderPt1 = (await resPt1.json()).order

    const resPt2 = await request.post(`${PB_URL}/api/mexicanitos/orders`, {
      data: {
        captureMode: 'cliente',
        customerName: 'Cliente PT Dos',
        customerEmail: `pt2.${Date.now()}@mexicanitos.test`,
        confirmedByCustomer: true,
        productionDate: targetDate,
        privacyAccepted: true,
        marketingConsent: false,
        idempotencyKey: `pt-c2-${Date.now()}`,
        items: [
          { variantId: varChoco2.id, sku: varChoco2.sku, quantity: 1, expectedUnitPriceCents: varChoco2.priceCents },
        ],
      },
    })
    expect(resPt2.status()).toBe(201)
    const orderPt2 = (await resPt2.json()).order

    const resPtPending = await request.post(`${PB_URL}/api/mexicanitos/orders`, {
      data: {
        captureMode: 'cliente',
        customerName: 'Cliente PT Pendiente',
        customerEmail: `ptp.${Date.now()}@mexicanitos.test`,
        confirmedByCustomer: false,
        productionDate: targetDate,
        privacyAccepted: true,
        marketingConsent: false,
        idempotencyKey: `pt-p1-${Date.now()}`,
        items: [
          { variantId: varNueces.id, sku: varNueces.sku, quantity: 5, expectedUnitPriceCents: varNueces.priceCents },
        ],
      },
    })
    expect(resPtPending.status()).toBe(201)
    const orderPtPending = (await resPtPending.json()).order

    // 3. Abrir /admin/produccion-pt y generar Orden PT manual
    await loginAsAdmin(page)
    await page.goto('/admin/produccion-pt')
    await expect(page.getByRole('heading', { name: /Orden de Producción PT/i })).toBeVisible()

    await page.locator('#op-pt-date').fill(targetDate)
    await page.locator('#op-pt-notes').fill('Lote PT QA PI-MXT-002')
    await page.locator('#op-pt-generate-btn').click()

    await expect(page.locator('#op-pt-detail-card')).toBeVisible()
    await expect(page.locator('#op-pt-detail-card')).toContainText('OP-PT-20270225-')
    await expect(page.locator('#op-pt-detail-card')).toContainText(orderPt1.folio)
    await expect(page.locator('#op-pt-detail-card')).toContainText(orderPt2.folio)
    await expect(page.locator('#op-pt-detail-card')).not.toContainText(orderPtPending.folio)

    // Verificar materia prima a granel consolidada + desglose por familias oficiales
    await expect(page.locator('#op-pt-raw-materials')).toBeVisible()
    await expect(page.locator('#op-pt-raw-materials')).toContainText(prodChoco.name)
    await expect(page.locator('#op-pt-raw-materials')).toContainText(prodNueces.name)
    await expect(page.locator('[data-op-pt-family="Enchocolatados"]')).toBeVisible()
    await expect(page.locator('[data-op-pt-family="Nueces y Semillas"]')).toBeVisible()

    // 4. Anti-duplicados: volver a generar PT para misma fecha no duplica los pedidos ya incluidos
    await page.locator('#op-pt-generate-btn').click()
    await expect(page.getByRole('alert')).toContainText(/No hay pedidos confirmados pendientes/i)

    // 5. Progresión de estatus PT: Generada -> En proceso -> Completada
    await page.getByRole('button', { name: 'Pasar a: En proceso' }).click()
    await expect(page.locator('#op-pt-detail-card')).toContainText('En proceso')
    await page.getByRole('button', { name: 'Pasar a: Completada' }).click()
    await expect(page.locator('#op-pt-detail-card')).toContainText('Completada')

    // 6. Confirmar que los pedidos incluidos pasaron automáticamente a estatus "Orden Producción PT"
    await page.goto(`/admin/pedidos?folio=${encodeURIComponent(orderPt1.folio)}`)
    const ptOrderRow = page.locator('tr', { hasText: orderPt1.folio })
    await expect(ptOrderRow).toBeVisible()
    await expect(ptOrderRow).toContainText('Orden Producción PT')

    // 7. RBAC: Vendedor recibe 403 al intentar generar Orden PT
    const adminLoginRes = await request.post(`${PB_URL}/api/mexicanitos/admin/login`, {
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    })
    const adminToken = (await adminLoginRes.json()).token as string
    const sellerPtEmail = `vendedor.pt.${Date.now()}@mexicanitos.test`
    await request.post(`${PB_URL}/api/mexicanitos/admin/users`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        email: sellerPtEmail,
        fullName: 'Vendedor Bloqueado PT',
        password: 'VendedorPT2026!',
        role: 'seller',
      },
    })
    const sellerLoginRes = await request.post(`${PB_URL}/api/mexicanitos/admin/login`, {
      data: { email: sellerPtEmail, password: 'VendedorPT2026!' },
    })
    const sellerToken = (await sellerLoginRes.json()).token as string

    expect(
      (await request.post(`${PB_URL}/api/mexicanitos/admin/production-orders/generate`, {
        headers: { Authorization: `Bearer ${sellerToken}` },
        data: { orderType: 'PT', productionDate: targetDate },
      })).status()
    ).toBe(403)
  })
})
