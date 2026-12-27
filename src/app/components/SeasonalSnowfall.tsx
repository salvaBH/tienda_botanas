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

interface CrystalConfig {
  id: number
  leftPercent: number
  sizePx: number
  durationSec: number
  delaySec: number
  opacity: number
  driftPx: number
  isGold: boolean
}

// Micro-copos sutiles (polvo de nieve)
const FLAKES: FlakeConfig[] = Array.from({ length: 30 }, (_, i) => {
  const seed = (i * 37 + 13) % 100
  const leftPercent = ((i * 29 + 7) % 98) + 1
  const sizePx = i % 5 === 0 ? 5.2 : i % 3 === 0 ? 3.8 : 2.5
  const durationSec = 13 + (seed % 14)
  const delaySec = -((i * 1.73) % durationSec)
  const opacity = i % 4 === 0 ? 0.42 : i % 2 === 0 ? 0.28 : 0.18
  const driftPx = (i % 2 === 0 ? 1 : -1) * (12 + (seed % 26))
  const isGold = i % 4 === 0
  const blurPx = sizePx >= 5 ? 0.6 : 0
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

// Copos cristalinos más grandes (2x a 4x) donde se aprecia la forma geométrica del copo
const CRYSTALS: CrystalConfig[] = Array.from({ length: 14 }, (_, i) => {
  const seed = (i * 53 + 19) % 100
  const leftPercent = ((i * 23 + 11) % 94) + 3
  // Tamaños variados entre 12px y 22px (doble a triple del copo base)
  const sizePx = i % 4 === 0 ? 21 : i % 3 === 0 ? 17 : i % 2 === 0 ? 14 : 12
  const durationSec = 17 + (seed % 13)
  const delaySec = -((i * 2.41 + 1.5) % durationSec)
  const opacity = sizePx >= 20 ? 0.48 : sizePx >= 16 ? 0.4 : 0.32
  const driftPx = (i % 2 === 0 ? 1 : -1) * (18 + (seed % 28))
  const isGold = i % 3 === 0
  return {
    id: i,
    leftPercent,
    sizePx,
    durationSec,
    delaySec,
    opacity,
    driftPx,
    isGold,
  }
})

function SnowflakeCrystalSvg({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* 3 ejes principales de 6 puntas */}
      <line x1="12" y1="2" x2="12" y2="22" />
      <line x1="3.34" y1="7" x2="20.66" y2="17" />
      <line x1="20.66" y1="7" x2="3.34" y2="17" />
      {/* Ramificaciones cristalinas en cada punta */}
      <polyline points="9.5 4.8 12 7 14.5 4.8" />
      <polyline points="9.5 19.2 12 17 14.5 19.2" />
      <polyline points="5.2 10.6 7.8 9.6 7.4 6.9" />
      <polyline points="18.8 13.4 16.2 14.4 16.6 17.1" />
      <polyline points="16.6 6.9 16.2 9.6 18.8 10.6" />
      <polyline points="7.4 17.1 7.8 14.4 5.2 13.4" />
      {/* Centro cristalino */}
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  )
}

/**
 * Capa atmosférica de nieve invernal en crema y dorado suave:
 * - Combina micro-copos y copos cristalinos más grandes (12–21 px) con rotación suave.
 * - pointer-events-none: nunca bloquea clics ni lectura.
 * - no-print: se oculta al imprimir recibos o listas de precios.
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
        return <span key={`dot-${flake.id}`} className="mxt-snowflake" style={style} />
      })}

      {CRYSTALS.map((crystal) => {
        const style: CSSProperties = {
          left: `${crystal.leftPercent}%`,
          opacity: crystal.opacity,
          color: crystal.isGold ? '#DFC592' : '#F5EFE3',
          filter: crystal.isGold
            ? 'drop-shadow(0 0 6px rgba(198, 166, 107, 0.5))'
            : 'drop-shadow(0 0 6px rgba(245, 239, 227, 0.45))',
          animationDuration: `${crystal.durationSec}s`,
          animationDelay: `${crystal.delaySec}s`,
          ['--snow-drift' as string]: `${crystal.driftPx}px`,
        }
        return (
          <span key={`crystal-${crystal.id}`} className="mxt-snow-crystal" style={style}>
            <SnowflakeCrystalSvg size={crystal.sizePx} />
          </span>
        )
      })}
    </div>
  )
}

/**
 * Acumulado sutil de nieve en la parte inferior de la página (pie de página).
 * Solo visible cuando el efecto de nieve de temporada está activo.
 */
export function SeasonalSnowDrift() {
  const storeSettings = useStoreSettings()
  if (storeSettings.seasonalEffect !== 'snow') return null

  return (
    <div
      aria-hidden="true"
      className="no-print mxt-snow-drift pointer-events-none relative w-full overflow-hidden leading-none select-none"
    >
      <svg
        viewBox="0 0 1440 96"
        preserveAspectRatio="none"
        className="block h-12 w-full sm:h-16"
      >
        <defs>
          <linearGradient id="mxtSnowBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DFC592" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#F5EFE3" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="mxtSnowMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5EFE3" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#F5EFE3" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id="mxtSnowFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
            <stop offset="55%" stopColor="#F5EFE3" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#E9DEC9" stopOpacity="0.48" />
          </linearGradient>
        </defs>

        {/* Capa trasera (duna suave con destello dorado) */}
        <path
          d="M0,58 C180,22 340,76 560,44 C780,12 980,72 1220,38 C1320,24 1390,34 1440,46 L1440,96 L0,96 Z"
          fill="url(#mxtSnowBack)"
        />
        {/* Capa intermedia */}
        <path
          d="M0,66 C210,38 390,82 640,56 C860,32 1080,78 1290,52 C1365,43 1410,48 1440,56 L1440,96 L0,96 Z"
          fill="url(#mxtSnowMid)"
        />
        {/* Capa frontal de nieve acumulada */}
        <path
          d="M0,74 C140,56 260,84 430,68 C610,50 760,86 960,66 C1140,48 1300,78 1440,64 L1440,96 L0,96 Z"
          fill="url(#mxtSnowFront)"
        />
      </svg>
    </div>
  )
}
