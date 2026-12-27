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
 * Acumulado orgánico de nieve en la base de la página (pie de página).
 * Simula montículos asimétricos arrastrados por el viento (más altos en extremos
 * y suaves en el centro) con brillo escarchado y destellos asentados.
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
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="block h-16 w-full sm:h-24"
      >
        <defs>
          <filter id="mxtSnowSoft" x="-5%" y="-20%" width="110%" height="140%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <linearGradient id="mxtDriftFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DFC592" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#F5EFE3" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="mxtDriftMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5EFE3" stopOpacity="0.42" />
            <stop offset="65%" stopColor="#E6DCC8" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#C6A66B" stopOpacity="0.14" />
          </linearGradient>
          <linearGradient id="mxtDriftFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="35%" stopColor="#F8F3EA" stopOpacity="0.82" />
            <stop offset="78%" stopColor="#E9DFCE" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#D6C8B0" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id="mxtDriftHighlight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Bruma/escarcha suave de fondo en extremos */}
        <path
          d="M0,48 C95,28 190,62 315,74 C440,86 520,58 670,84 C810,106 945,62 1110,56 C1250,50 1355,22 1440,38 L1440,120 L0,120 Z"
          fill="url(#mxtDriftFar)"
          filter="url(#mxtSnowSoft)"
        />

        {/* Montículos intermedios asimétricos (más cargados hacia las esquinas) */}
        <path
          d="M0,56 C85,40 165,44 255,68 C330,88 415,92 505,82 C585,74 645,96 760,94 C875,92 940,66 1055,68 C1175,70 1285,36 1385,42 C1412,44 1428,48 1440,52 L1440,120 L0,120 Z"
          fill="url(#mxtDriftMid)"
        />

        {/* Banco frontal principal: montículos irregulares con barridos de viento */}
        <path
          d="M0,68 C58,54 118,58 175,74 C230,90 278,100 355,96 C428,92 465,78 538,86 C605,94 662,108 745,104 C828,100 885,84 958,88 C1025,92 1070,104 1142,92 C1218,79 1272,56 1352,58 C1392,59 1420,66 1440,72 L1440,120 L0,120 Z"
          fill="url(#mxtDriftFront)"
        />

        {/* Pequeñas lomas frontales extras para romper simetría */}
        <path
          d="M0,92 C60,78 125,84 190,100 C240,112 295,114 340,120 L0,120 Z"
          fill="#FFFFFF"
          fillOpacity="0.45"
        />
        <path
          d="M1120,120 C1185,104 1265,78 1348,80 C1395,81 1422,88 1440,94 L1440,120 Z"
          fill="#FFFFFF"
          fillOpacity="0.5"
        />

        {/* Cresta luminosa sutil sobre los montículos frontales */}
        <path
          d="M0,68 C58,54 118,58 175,74 C230,90 278,100 355,96 C428,92 465,78 538,86 C605,94 662,108 745,104 C828,100 885,84 958,88 C1025,92 1070,104 1142,92 C1218,79 1272,56 1352,58 C1392,59 1420,66 1440,72"
          fill="none"
          stroke="url(#mxtDriftHighlight)"
          strokeWidth="2.5"
        />

        {/* Motitas de nieve recién asentada y destellos discretos */}
        <circle cx="96" cy="70" r="2.2" fill="#FFFFFF" fillOpacity="0.85" />
        <circle cx="142" cy="84" r="1.5" fill="#DFC592" fillOpacity="0.7" />
        <circle cx="318" cy="102" r="1.8" fill="#FFFFFF" fillOpacity="0.75" />
        <circle cx="514" cy="92" r="2" fill="#FFFFFF" fillOpacity="0.8" />
        <circle cx="712" cy="109" r="1.6" fill="#DFC592" fillOpacity="0.65" />
        <circle cx="932" cy="94" r="2.1" fill="#FFFFFF" fillOpacity="0.8" />
        <circle cx="1188" cy="88" r="1.7" fill="#DFC592" fillOpacity="0.7" />
        <circle cx="1324" cy="68" r="2.4" fill="#FFFFFF" fillOpacity="0.9" />
        <circle cx="1378" cy="82" r="1.6" fill="#FFFFFF" fillOpacity="0.75" />
      </svg>
    </div>
  )
}
