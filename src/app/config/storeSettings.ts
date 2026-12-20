import type { StoreSettings } from '../types/store'

/**
 * Configuración centralizada de Tienda Mexicanitos.
 * En Fase 2/3 esta configuración se leerá y editará desde la tabla `store_settings` en Supabase.
 */
export const storeSettings: StoreSettings = {
  brandName: 'Mexicanitos de Autor',
  appName: 'Tienda Mexicanitos',
  tagline: 'Un tentempié con clase',
  logoUrl: '/Mexicanitos_logo.png',
  instagramHandle: '@mexicanitos.deautor',
  instagramUrl: 'https://www.instagram.com/mexicanitos.deautor/',
  primaryEmail: 'info@mexicanitos.mx',
  secondaryEmail: 'hola.mexicanitos@outlook.com',
  // Número oficial confirmado y validado por el propietario (55-6532-1911).
  phoneDisplayRaw: '55-6532-1911',
  phoneValidatedForWhatsApp: true,
  whatsappNumberE164: '525565321911',
  currency: 'MXN',
  timezone: 'America/Mexico_City',
  heroTitle: 'Sabores que se disfrutan, detalles que se comparten.',
  heroSubtitle:
    'Descubre nuestra selección de productos y encuentra tus favoritos.',
  heroPrimaryCta: 'Explorar catálogo',
  heroSecondaryCta: 'Conoce Mexicanitos',
  deliveryDefaultMethod: 'Entrega por acordar',
  deliveryConfirmationMessage:
    'Mexicanitos se pondrá en contacto contigo para confirmar la disponibilidad, el importe final y coordinar la entrega de tu pedido.',
  // Efecto visual de temporada ('snow' para invierno/Navidad, 'none' para desactivar).
  // En Fase 3 se podrá encender o apagar desde el Panel Administrativo con un clic.
  seasonalEffect: 'snow',
  homeSections: {
    categories: true,
    featured: true,
    favorites: true,
    newArrivals: true,
    howToOrder: true,
    contactBanner: true,
  },
}
