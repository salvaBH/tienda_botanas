import type { CSSProperties } from 'react'
import { useStoreSettings } from '../context/StoreSettingsContext'

interface FlakeConfig {
  id: number
  leftPercent: number
  sizePx: number
  durationSec: number
  delaySec: number
  opacity: number
  driftPx: number
  isGold: boolean
  blurPx: number
}

// Distribución determinista para evitar re-cálculos y mantener caída orgánica y ligera
const FLAKES: FlakeConfig[] = Array.from({ length: 38 }, (_, i) => {
  const seed = (i * 37 + 13) % 100
  const leftPercent = ((i * 29 + 7) % 98) + 1
  const sizePx = i % 5 === 0 ? 5.5 : i % 3 === 0 ? 4 : 2.6
  const durationSec = 13 + (seed % 14)
  const delaySec = -((i * 1.73) % durationSec)
  const opacity = i % 4 === 0 ? 0.42 : i % 2 === 0 ? 0.28 : 0.18
  const driftPx = (i % 2 === 0 ? 1 : -1) * (12 + (seed % 26))
  const isGold = i % 4 === 0
  const blurPx = sizePx >= 5 ? 0.8 : 0
  return {
    id: i,
    leftPercent,
    sizePx,
    durationSec,
    delaySec,
    opacity,
    driftPx,
    isGold,
    blurPx,
  }
})

/**
 * Capa atmosférica sutil de nieve invernal en crema y dorado suave.
 * - pointer-events-none: nunca bloquea clics ni interacciones.
 * - no-print: se oculta al imprimir recibos o listas de precios.
 * - Respeta prefers-reduced-motion para accesibilidad.
 */
export function SeasonalSnowfall() {
  const storeSettings = useStoreSettings()
  if (storeSettings.seasonalEffect !== 'snow') return null

  return (
    <div
      aria-hidden="true"
      className="no-print mxt-snow-layer pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {FLAKES.map((flake) => {
        const style: CSSProperties = {
          left: `${flake.leftPercent}%`,
          width: `${flake.sizePx}px`,
          height: `${flake.sizePx}px`,
          opacity: flake.opacity,
          backgroundColor: flake.isGold ? '#DFC592' : '#F5EFE3',
          boxShadow: flake.isGold
            ? '0 0 8px rgba(198, 166, 107, 0.45)'
            : '0 0 6px rgba(245, 239, 227, 0.35)',
          filter: flake.blurPx ? `blur(${flake.blurPx}px)` : undefined,
          animationDuration: `${flake.durationSec}s`,
          animationDelay: `${flake.delaySec}s`,
          ['--snow-drift' as string]: `${flake.driftPx}px`,
        }
        return <span key={flake.id} className="mxt-snowflake" style={style} />
      })}
    </div>
  )
}
