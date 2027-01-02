import { test, expect } from '@playwright/test'

const PB_URL = process.env.E2E_PB_URL || 'http://127.0.0.1:8090'

test.describe('Tienda Mexicanitos — Casos de Prueba (CdP) Fase 1 y Fase 2', () => {
  test('CdP-01: Catálogo público sin autenticación con 25 productos y fotos WebP sin errores', async ({
    page,
  }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    await page.goto('/catalogo')
    await expect(page.getByRole('heading', { name: 'Nuestros productos' })).toBeVisible()

    const cards = page.locator('article')
    await expect(cards).toHaveCount(25)

    // Verificar que productos ocultos (Futuras / No-vigentes) no se muestran en tienda pública
    await expect(page.getByText('Nuez Pecana')).toHaveCount(0)
    await expect(page.getByText('Palomitas Gourmet')).toHaveCount(0)
    await expect(page.getByText('Caja Especial (4 frascos)')).toHaveCount(0)

    // Ningún producto con marcador "Fotografía pendiente"
    await expect(page.getByText('Fotografía pendiente')).toHaveCount(0)

    // Desplazar hasta el final para activar carga diferida (loading="lazy") de todas las fotos
    await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('main img')) as HTMLImageElement[]
      for (const img of imgs) {
        img.scrollIntoView()
        if (!img.complete) {
          await new Promise<void>((resolve) => {
            img.addEventListener('load', () => resolve(), { once: true })
            img.addEventListener('error', () => resolve(), { once: true })
            setTimeout(resolve, 3000)
          })
        }
      }
    })

    // Todas las imágenes de producto cargadas correctamente en WebP
    const imgAudit = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('main img')) as HTMLImageElement[]
      return {
        total: imgs.length,
        broken: imgs
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.src),
        nonWebp: imgs
          .filter((img) => img.src.includes('/productos/') && !img.src.endsWith('.webp'))
          .map((img) => img.src),
      }
    })

    expect(imgAudit.total).toBe(25)
    expect(imgAudit.broken).toEqual([])
    expect(imgAudit.nonWebp).toEqual([])
    expect(consoleErrors).toEqual([])
  })

  test('CdP-02: Persistencia del carrito al recargar y cero datos personales en localStorage', async ({
    page,
  }) => {
    await page.goto('/producto/bombones-cubiertos-de-chocolate')
    await page.getByRole('button', { name: /Bolsa Medium/i }).click()
    await page.getByRole('button', { name: /Agregar al carrito/i }).first().click()

    await expect(page.getByRole('dialog', { name: 'Carrito de compras' })).toBeVisible()

    // Recargar navegador y verificar que el carrito se conserva
    await page.reload()
    await expect(
      page.getByRole('button', { name: /Abrir carrito de compras \(1 unidades?\)/i })
    ).toBeVisible()

    // Confirmar que localStorage solo guarda IDs y cantidades, jamás datos personales
    const storageDump = await page.evaluate(() => JSON.stringify(window.localStorage))
    expect(storageDump).toContain('tienda_mexicanitos_cart_v1')
    expect(storageDump).not.toContain('customerName')
    expect(storageDump).not.toContain('customerPhone')
    expect(storageDump).not.toContain('customerEmail')
  })

  test('CdP-03: Pedido con un producto sin correo electrónico, folio real y botón de WhatsApp', async ({
    page,
  }) => {
    await page.goto('/producto/almendra-cubierta-con-chocolate-y-matcha')
    await page.getByRole('button', { name: /Bolsa Medium/i }).click()
    await page.getByRole('button', { name: 'Aumentar cantidad' }).click()
    await page.getByRole('button', { name: /Agregar al carrito/i }).first().click()

    await page.getByRole('link', { name: 'Registrar pedido' }).click()
    await expect(page).toHaveURL(/\/pedido$/)

    await page.getByLabel(/Nombre completo/i).fill('Laura QA Uno')
    await page.getByLabel(/Número celular/i).fill('55 4433 2211')
    // Correo vacío a propósito
    await page.getByRole('checkbox', { name: /Aviso de privacidad/i }).check()
    await page.getByRole('button', { name: 'Confirmar mi pedido' }).click()

    // Modal de confirmación explícita previo al guardado (PI-MXT-010)
    await expect(page.locator('#order-confirm-modal')).toBeVisible()
    await expect(page.locator('#order-confirm-modal')).toContainText('$158 MXN')
    await page.locator('#confirm-save-order-btn').click()

    await expect(page).toHaveURL(/\/confirmacion$/)
    await expect(page.getByText('¡Gracias por elegir Mexicanitos!')).toBeVisible()
    await expect(page.getByText('Confirmado', { exact: true })).toBeVisible()
    await expect(page.locator('#confirmation-manage-order-link')).toBeVisible()

    // Folio real generado por servidor (formato MXT-YYYYMMDD-XXXX, nunca -P1-)
    const folioText = await page.locator('.font-mono').first().innerText()
    expect(folioText.trim()).toMatch(/^MXT-\d{8}-\d{4}$/)
    expect(folioText).not.toContain('-P1-')

    // Total exacto ($79 x 2 = $158 MXN) y carrito limpiado después de confirmar
    await expect(page.getByText('$158 MXN')).toBeVisible()
    await expect(
      page.getByRole('button', { name: /Abrir carrito de compras \(0 unidades\)/i })
    ).toBeVisible()

    // Enlace de WhatsApp activo con el número oficial 55-6532-1911 y folio incluido
    const waLink = page.getByRole('link', { name: /Contactar por WhatsApp/i })
    await expect(waLink).toBeVisible()
    const href = await waLink.getAttribute('href')
    expect(href).toContain('https://wa.me/525565321911?text=')
    expect(href).toContain(encodeURIComponent(folioText.trim()))
  })

  test('CdP-04: Pedido con múltiples productos y distintas variantes del mismo producto (sin botón público Vendedor)', async ({
    page,
  }) => {
    // Variante 1 de Bombones: Frasco 6.7 oz ($95)
    await page.goto('/producto/bombones-cubiertos-de-chocolate')
    await page.getByRole('button', { name: /Frasco 6\.7 oz/i }).click()
    await page.getByRole('button', { name: /Agregar al carrito/i }).first().click()
    await page.getByRole('button', { name: 'Cerrar carrito' }).first().click()

    // Variante 2 del mismo producto: Bolsa Medium 100 g ($49)
    await page.getByRole('button', { name: /Bolsa Medium/i }).click()
    await page.getByRole('button', { name: /Agregar al carrito/i }).first().click()
    await page.getByRole('button', { name: 'Cerrar carrito' }).first().click()

    // Segundo producto: Cacahuate Japonés Bolsa Medium 100 g ($35 — presentación vigente Dic 2026)
    await page.goto('/producto/cacahuate-japones')
    await expect(page.getByRole('button', { name: /Bolsa Small/i })).toHaveCount(0)
    await page.getByRole('button', { name: /Bolsa Medium/i }).click()
    await page.getByRole('button', { name: /Agregar al carrito/i }).first().click()

    await page.getByRole('link', { name: 'Registrar pedido' }).click()

    // PI-MXT-003: el botón público Vendedor ya no existe en tienda (Venta Directa vive autenticada en /admin/venta-directa)
    await expect(page.getByRole('button', { name: /Vendedor/i })).toHaveCount(0)

    await page.getByLabel(/Nombre completo/i).fill('Carlos Multi Variante')
    await page.getByLabel(/Número celular/i).fill('+52 55 8877 6655')
    await page.getByLabel(/Correo electrónico/i).fill('carlos.qa@example.com')
    await page.getByRole('checkbox', { name: /Aviso de privacidad/i }).check()
    await page.getByRole('button', { name: 'Confirmar mi pedido' }).click()
    await expect(page.locator('#order-confirm-modal')).toBeVisible()
    await page.locator('#confirm-save-order-btn').click()

    await expect(page).toHaveURL(/\/confirmacion$/)
    // Total exacto: $95 + $49 + $35 = $179 MXN
    await expect(page.getByText('$179 MXN')).toBeVisible()
    await expect(page.locator('tbody tr')).toHaveCount(3)
  })

  test('CdP-05: Rechazo de celular inválido o ausencia total de contacto en formulario y servidor', async ({
    page,
    request,
  }) => {
    await page.goto('/producto/almendra')
    await page.getByRole('button', { name: /Agregar al carrito/i }).first().click()
    await page.getByRole('link', { name: 'Registrar pedido' }).click()

    // 1. Sin celular ni correo: bloqueado en UI
    await page.getByLabel(/Nombre completo/i).fill('Prueba Sin Contacto')
    await page.getByRole('checkbox', { name: /Aviso de privacidad/i }).check()
    await page.getByRole('button', { name: 'Confirmar mi pedido' }).click()
    await expect(page).toHaveURL(/\/pedido$/)
    await expect(page.locator('#order-confirm-modal')).toHaveCount(0)
    await expect(page.getByText(/celular \(10 dígitos\) o un correo electrónico/i)).toBeVisible()

    // 2. Celular inválido (5 dígitos): bloqueado en UI
    await page.getByLabel(/Número celular/i).fill('12345')
    await page.getByRole('button', { name: 'Confirmar mi pedido' }).click()
    await expect(page).toHaveURL(/\/pedido$/)
    await expect(page.getByText(/exactamente 10 dígitos/i)).toBeVisible()

    // 3. Validación directa en servidor: celular inválido y contacto vacío
    const apiRes = await request.post(`${PB_URL}/api/mexicanitos/orders`, {
      data: {
        customerName: 'Prueba API',
        customerPhone: '12345',
        privacyAccepted: true,
        idempotencyKey: `cdp05-${Date.now()}`,
        items: [{ sku: 'MXT-CH01-M100', quantity: 1 }],
      },
    })
    expect(apiRes.status()).toBe(400)
    const body = await apiRes.json()
    expect(body.code).toBe('VALIDATION_ERROR')

    const emptyContactRes = await request.post(`${PB_URL}/api/mexicanitos/orders`, {
      data: {
        customerName: 'Prueba API Sin Contacto',
        privacyAccepted: true,
        idempotencyKey: `cdp05-empty-${Date.now()}`,
        items: [{ sku: 'MXT-CH01-M100', quantity: 1 }],
      },
    })
    expect(emptyContactRes.status()).toBe(400)
  })

  test('CdP-06: Rechazo de correo electrónico inválido en formulario y servidor', async ({
    page,
    request,
  }) => {
    await page.goto('/producto/almendra')
    await page.getByRole('button', { name: /Agregar al carrito/i }).first().click()
    await page.getByRole('link', { name: 'Registrar pedido' }).click()

    await page.getByLabel(/Nombre completo/i).fill('Prueba Correo')
    await page.getByLabel(/Número celular/i).fill('55 2233 4455')
    await page.getByLabel(/Correo electrónico/i).fill('correo-sin-arroba')
    await page.getByRole('checkbox', { name: /Aviso de privacidad/i }).check()
    await page.getByRole('button', { name: 'Confirmar mi pedido' }).click()

    await expect(page).toHaveURL(/\/pedido$/)
    await expect(page.getByText(/formato del correo electrónico/i)).toBeVisible()

    // Validación directa en servidor
    const apiRes = await request.post(`${PB_URL}/api/mexicanitos/orders`, {
      data: {
        customerName: 'Prueba API Correo',
        customerPhone: '55 2233 4455',
        customerEmail: 'correo-sin-arroba',
        privacyAccepted: true,
        idempotencyKey: `cdp06-${Date.now()}`,
        items: [{ sku: 'MXT-CH01-M100', quantity: 1 }],
      },
    })
    expect(apiRes.status()).toBe(400)
    const body = await apiRes.json()
    expect(body.code).toBe('VALIDATION_ERROR')
  })

  test('CdP-07: Carrito vacío bloquea registro en interfaz y en servidor', async ({
    page,
    request,
  }) => {
    await page.goto('/pedido')
    await expect(page.getByRole('heading', { name: 'Tu carrito está vacío' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Confirmar mi pedido' })).toHaveCount(0)

    const apiRes = await request.post(`${PB_URL}/api/mexicanitos/orders`, {
      data: {
        customerName: 'Carrito Vacío',
        customerPhone: '55 1122 3344',
        privacyAccepted: true,
        idempotencyKey: `cdp07-${Date.now()}`,
        items: [],
      },
    })
    expect(apiRes.status()).toBe(400)
    const body = await apiRes.json()
    expect(body.code).toBe('EMPTY_CART')
  })

  test('CdP-08: Producto agotado o no disponible rechazado con alerta clara sin borrar carrito', async ({
    page,
    request,
  }) => {
    // 1. Validación directa en servidor con SKU inexistente/inactivo -> 409 PRODUCT_UNAVAILABLE
    const apiRes = await request.post(`${PB_URL}/api/mexicanitos/orders`, {
      data: {
        customerName: 'Prueba Agotado',
        customerPhone: '55 6677 8899',
        privacyAccepted: true,
        idempotencyKey: `cdp08-api-${Date.now()}`,
        items: [{ sku: 'MXT-AGOTADO-999', quantity: 1 }],
      },
    })
    expect(apiRes.status()).toBe(409)
    const apiBody = await apiRes.json()
    expect(apiBody.code).toBe('PRODUCT_UNAVAILABLE')

    // 2. Validación de manejo en UI ante respuesta 409 PRODUCT_UNAVAILABLE del servidor
    await page.goto('/producto/gomitas-de-gota')
    await page.getByRole('button', { name: /Agregar al carrito/i }).first().click()
    await page.getByRole('link', { name: 'Registrar pedido' }).click()

    await page.route('**/api/mexicanitos/orders', async (route) => {
      await route.fulfill({
        status: 409,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 'PRODUCT_UNAVAILABLE',
          message: 'Uno o más productos de tu carrito ya no están disponibles.',
          unavailableItems: [
            {
              sku: 'MXT-GM02-F165',
              productName: 'Gomitas de Gota',
              presentation: 'Frasco 6.7 oz · 165 g',
              reason: 'Producto agotado.',
            },
          ],
        }),
      })
    })

    await page.getByLabel(/Nombre completo/i).fill('Prueba UI Agotado')
    await page.getByLabel(/Número celular/i).fill('55 6677 8899')
    await page.getByRole('checkbox', { name: /Aviso de privacidad/i }).check()
    await page.getByRole('button', { name: 'Confirmar mi pedido' }).click()
    await expect(page.locator('#order-confirm-modal')).toBeVisible()
    await page.locator('#confirm-save-order-btn').click()

    await expect(page).toHaveURL(/\/pedido$/)
    await expect(page.getByRole('alert')).toContainText('Producto agotado.')
    // Carrito preservado
    await expect(
      page.getByRole('button', { name: /Abrir carrito de compras \(1 unidades?\)/i })
    ).toBeVisible()
  })

  test('CdP-09: Cambio de precio antes de confirmar (aviso al cliente y aceptación explícita contra PocketBase real)', async ({
    page,
  }) => {
    await page.goto('/producto/bombones-cubiertos-de-chocolate')
    await page.getByRole('button', { name: /Bolsa Medium/i }).click()
    await page.getByRole('button', { name: /Agregar al carrito/i }).first().click()
    await page.getByRole('link', { name: 'Registrar pedido' }).click()

    // En el primer intento, enviamos un precio esperado desactualizado ($10 vs $49 real en BD)
    // dejando pasar la petición real hacia PocketBase para validar su detección 409 PRICE_CHANGED
    let firstAttempt = true
    await page.route('**/api/mexicanitos/orders', async (route) => {
      const req = route.request()
      if (firstAttempt && req.method() === 'POST') {
        firstAttempt = false
        const json = req.postDataJSON()
        json.items[0].expectedUnitPriceCents = 1000
        await route.continue({ postData: JSON.stringify(json) })
      } else {
        await route.continue()
      }
    })

    await page.getByLabel(/Nombre completo/i).fill('Cliente Cambio Precio')
    await page.getByLabel(/Número celular/i).fill('55 3344 5566')
    await page.getByRole('checkbox', { name: /Aviso de privacidad/i }).check()
    await page.getByRole('button', { name: 'Confirmar mi pedido' }).click()
    await expect(page.locator('#order-confirm-modal')).toBeVisible()
    await page.locator('#confirm-save-order-btn').click()

    // Debe permanecer en /pedido y mostrar la alerta con precio anterior ($10) y nuevo ($49)
    await expect(page).toHaveURL(/\/pedido$/)
    const alert = page.getByRole('alert')
    await expect(alert).toContainText('$10')
    await expect(alert).toContainText('$49')

    // El cliente acepta los precios actualizados y confirma
    await page
      .getByRole('button', { name: /Aceptar precios actualizados y confirmar pedido/i })
      .click()

    await expect(page).toHaveURL(/\/confirmacion$/)
    await expect(page.getByText('$49 MXN')).toBeVisible()
  })

  test('CdP-10: Doble clic / reintento simultáneo no genera pedidos duplicados (Idempotencia)', async ({
    request,
  }) => {
    const sharedKey = `cdp10-idemp-${Date.now()}`
    const payload = {
      customerName: 'Cliente Doble Clic',
      customerPhone: '55 7788 9900',
      privacyAccepted: true,
      marketingConsent: false,
      idempotencyKey: sharedKey,
      items: [{ sku: 'MXT-CH01-M100', quantity: 1, expectedUnitPriceCents: 4900 }],
    }

    const res1 = await request.post(`${PB_URL}/api/mexicanitos/orders`, { data: payload })
    const res2 = await request.post(`${PB_URL}/api/mexicanitos/orders`, { data: payload })

    expect(res1.status()).toBe(201)
    expect(res2.status()).toBe(200)

    const body1 = await res1.json()
    const body2 = await res2.json()
    expect(body1.deduplicated).toBe(false)
    expect(body2.deduplicated).toBe(true)
    expect(body2.order.folio).toBe(body1.order.folio)
  })

  test('CdP-11: Pérdida de conexión durante el registro muestra error y conserva el carrito intacto', async ({
    page,
  }) => {
    await page.goto('/producto/nuez-de-la-india-horneada')
    await page.getByRole('button', { name: /Agregar al carrito/i }).first().click()
    await page.getByRole('link', { name: 'Registrar pedido' }).click()

    await page.route('**/api/mexicanitos/orders', async (route) => {
      await route.abort('failed')
    })

    await page.getByLabel(/Nombre completo/i).fill('Cliente Sin Red')
    await page.getByLabel(/Número celular/i).fill('55 5544 3322')
    await page.getByRole('checkbox', { name: /Aviso de privacidad/i }).check()
    await page.getByRole('button', { name: 'Confirmar mi pedido' }).click()
    await expect(page.locator('#order-confirm-modal')).toBeVisible()
    await page.locator('#confirm-save-order-btn').click()

    await expect(page).toHaveURL(/\/pedido$/)
    await expect(page.getByRole('alert')).toContainText(/Sin conexión/i)

    // Verificar que el carrito sigue intacto con el producto
    await page.goto('/carrito')
    await expect(page.getByText('Nuez de la India Horneada')).toBeVisible()
  })

  test('CdP-12: Seguridad y privacidad — bloqueo 403 a datos privados y confirmación aislada', async ({
    page,
    request,
  }) => {
    const privateCollections = [
      'customers',
      'orders',
      'order_items',
      'order_status_history',
      'privacy_consents',
      'payments',
      'audit_logs',
      'order_counters',
      'production_orders',
      'production_order_items',
    ]

    for (const col of privateCollections) {
      const res = await request.get(`${PB_URL}/api/collections/${col}/records`)
      expect(res.status(), `Colección ${col} debe rechazar lectura pública`).toBe(403)
    }

    // Acceso directo a /confirmacion en sesión limpia no debe mostrar datos de otros clientes
    await page.goto('/confirmacion')
    await expect(
      page.getByRole('heading', { name: /No hay un pedido reciente en esta sesión/i })
    ).toBeVisible()
  })

  test('CdP-13: Visualización responsive sin desbordamiento en Teléfono (390px), Tableta (768px) y Escritorio (1280px)', async ({
    page,
  }) => {
    const viewports = [
      { label: 'Telefono', width: 390, height: 844 },
      { label: 'Tableta', width: 768, height: 1024 },
      { label: 'Escritorio', width: 1280, height: 800 },
    ]
    const routes = ['/', '/catalogo', '/lista-precios', '/carrito']

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height })
      for (const route of routes) {
        await page.goto(route)
        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth - document.documentElement.clientWidth
        })
        expect(
          overflow,
          `Sin desbordamiento horizontal en ${vp.label} (${vp.width}px) ruta ${route}`
        ).toBeLessThanOrEqual(1)
      }
    }
  })

  test('CdP-14: PI-MXT-010 — Pedido solo con correo, edición con token en /mi-pedido y bloqueo al pasar a Orden Producción PT', async ({
    page,
    request,
  }) => {
    const buyerEmail = `comprador.pi010.${Date.now()}@mexicanitos.test`

    await page.goto('/producto/bombones-cubiertos-de-chocolate')
    await page.getByRole('button', { name: /Bolsa Medium/i }).click()
    await page.getByRole('button', { name: /Agregar al carrito/i }).first().click()
    await page.getByRole('link', { name: 'Registrar pedido' }).click()

    // Solo correo (sin celular)
    await page.getByLabel(/Nombre completo/i).fill('Elena Solo Correo')
    await page.getByLabel(/Correo electrónico/i).fill(buyerEmail)
    await page.getByRole('checkbox', { name: /Aviso de privacidad/i }).check()
    await page.getByRole('button', { name: 'Confirmar mi pedido' }).click()

    await expect(page.locator('#order-confirm-modal')).toBeVisible()
    await page.locator('#confirm-save-order-btn').click()

    await expect(page).toHaveURL(/\/confirmacion$/)
    await expect(page.getByText('Confirmado', { exact: true })).toBeVisible()
    await expect(page.locator('#confirmation-email-status')).toBeVisible()

    const folio = (await page.locator('.font-mono').first().innerText()).trim()
    const manageHref = await page.locator('#confirmation-manage-order-link').getAttribute('href')
    expect(manageHref).toMatch(/^\/mi-pedido\?token=/)
    const rawToken = new URL(`http://localhost${manageHref}`).searchParams.get('token') || ''
    expect(rawToken.length).toBeGreaterThanOrEqual(20)

    // Navegar a /mi-pedido con el enlace temporal y validar identidad por correo
    await page.locator('#confirmation-manage-order-link').click()
    await expect(page).toHaveURL(/\/mi-pedido\?token=/)
    await page.locator('#manage-contact').fill(buyerEmail)
    await page.locator('#manage-verify-btn').click()

    await expect(page.getByText(folio)).toBeVisible()
    await page.getByRole('button', { name: /Aumentar Bombones/i }).click()
    await page.locator('#manage-notes').fill('Ajustado por el comprador antes de producción')
    await page.locator('#manage-save-btn').click()

    await expect(page.getByText(/Cambios guardados en tu pedido/i)).toBeVisible()
    // 2 x $49 = $98 MXN
    await expect(page.getByText('$98 MXN')).toBeVisible()

    // Avanzar el pedido a Orden Producción PT vía API administrativa
    const adminEmail = process.env.E2E_ADMIN_EMAIL || 'qa-admin@mexicanitos.test'
    const adminPassword = process.env.E2E_ADMIN_PASSWORD || 'AdminQA2026!'
    const loginRes = await request.post(`${PB_URL}/api/mexicanitos/admin/login`, {
      data: { email: adminEmail, password: adminPassword },
    })
    expect(loginRes.status()).toBe(200)
    const adminToken = (await loginRes.json()).token as string

    const listRes = await request.get(
      `${PB_URL}/api/mexicanitos/admin/orders?q=${encodeURIComponent(folio)}`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    )
    expect(listRes.status()).toBe(200)
    const orderId = (await listRes.json()).orders[0].id as string

    const statusRes = await request.patch(`${PB_URL}/api/mexicanitos/admin/orders/${orderId}/status`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: { newStatus: 'Orden Producción PT', notes: 'Enviado a producción QA' },
    })
    expect(statusRes.status()).toBe(200)

    // Al reabrir /mi-pedido debe bloquear edición tanto en UI como en API (409 ORDER_LOCKED)
    await page.goto(manageHref!)
    await page.locator('#manage-contact').fill(buyerEmail)
    await page.locator('#manage-verify-btn').click()
    await expect(page.locator('#manage-order-locked-banner')).toBeVisible()
    await expect(page.locator('#manage-save-btn')).toHaveCount(0)

    const lockedPatch = await request.patch(`${PB_URL}/api/mexicanitos/orders/manage`, {
      data: {
        token: rawToken,
        contact: buyerEmail,
        items: [{ sku: 'MXT-CH01-M100', quantity: 3 }],
      },
    })
    expect(lockedPatch.status()).toBe(409)
    const lockedBody = await lockedPatch.json()
    expect(lockedBody.code).toBe('ORDER_LOCKED')
  })
})
