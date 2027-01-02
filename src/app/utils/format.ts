import type { LocalOrderPreview } from '../types/store'

export function formatMxnFromCents(cents: number): string {
  const pesos = cents / 100
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: pesos % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(pesos)
}

/**
 * Valida y normaliza un número celular mexicano de 10 dígitos, admitiendo prefijo +52 / 52.
 */
export function normalizeMexicanPhone(raw: string): {
  valid: boolean
  normalized: string
  formatted: string
  error?: string
} {
  const trimmed = raw.trim()
  if (!trimmed) {
    return {
      valid: false,
      normalized: '',
      formatted: '',
      error: 'Ingresa el número celular a 10 dígitos.',
    }
  }

  let digits = trimmed.replace(/\D/g, '')

  // Admitir prefijo internacional +52 o 52 seguido de 10 dígitos
  if (digits.length === 12 && digits.startsWith('52')) {
    digits = digits.slice(2)
  } else if (digits.length === 13 && digits.startsWith('521')) {
    digits = digits.slice(3)
  }

  if (digits.length !== 10) {
    return {
      valid: false,
      normalized: '',
      formatted: '',
      error: 'El celular debe tener exactamente 10 dígitos (ej. 55 1234 5678 o +52 55 1234 5678).',
    }
  }

  const formatted = `${digits.slice(0, 2)} ${digits.slice(2, 6)} ${digits.slice(6)}`
  return {
    valid: true,
    normalized: `+52${digits}`,
    formatted,
  }
}

export function validateOptionalEmail(raw: string): {
  valid: boolean
  cleaned: string
  error?: string
} {
  const cleaned = raw.trim()
  if (!cleaned) {
    return { valid: true, cleaned: '' }
  }
  if (cleaned.length > 160) {
    return { valid: false, cleaned, error: 'El correo electrónico es demasiado largo.' }
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
  if (!emailRegex.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      error: 'Verifica el formato del correo electrónico (ejemplo: nombre@correo.com).',
    }
  }
  return { valid: true, cleaned }
}

export function generatePhase1PreviewFolio(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const rand = String(Math.floor(1000 + Math.random() * 9000))
  return `MXT-${y}${m}${d}-P1-${rand}`
}

export function formatMexicoDateTime(iso: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'America/Mexico_City',
  }).format(new Date(iso))
}

export function buildOrderSummaryText(order: LocalOrderPreview): string {
  const lines = order.items.map(
    (item) =>
      `• ${item.quantity}x ${item.productName} (${item.presentation}) — ${formatMxnFromCents(item.lineTotalCents)}`
  )

  return [
    'Hola, Mexicanitos.',
    '',
    'Acabo de registrar el siguiente pedido:',
    '',
    `Folio: ${order.folio}`,
    `Cliente: ${order.customerName}`,
    ...(order.customerPhoneNormalized ? [`Celular: ${order.customerPhoneNormalized}`] : []),
    ...(order.customerEmail ? [`Correo: ${order.customerEmail}`] : []),
    ...(order.captureMode === 'vendedor' && order.sellerName
      ? [`Capturado por vendedor: ${order.sellerName}`]
      : []),
    '',
    'Productos:',
    ...lines,
    '',
    `Importe estimado: ${formatMxnFromCents(order.totalCents)} MXN`,
    `Entrega: ${order.deliveryMethod}`,
    '',
    'Me gustaría confirmar la disponibilidad y coordinar la entrega.',
    '¡Gracias!',
  ].join('\n')
}
