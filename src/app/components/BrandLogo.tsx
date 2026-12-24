import { useStoreSettings } from '../context/StoreSettingsContext'

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg'
  showTagline?: boolean
}

const sizeClasses: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-7 sm:h-8',
  md: 'h-9 sm:h-10',
  lg: 'h-12 sm:h-14',
}

/**
 * Muestra el logotipo oficial Mexicanitos_logo.png respetando sus proporciones,
 * colores y elementos originales (trazo oscuro sobre emblema crema sutil con borde dorado).
 */
export function BrandLogo({ size = 'md', showTagline = false }: BrandLogoProps) {
  const storeSettings = useStoreSettings()
  return (
    <div className="inline-flex items-center gap-3">
      <span className="inline-flex items-center rounded-md bg-[#F5EFE3] px-2.5 py-1 border border-[#C6A66B]/60 shadow-sm">
        <img
          src={storeSettings.logoUrl}
          alt={storeSettings.brandName}
          className={`${sizeClasses[size]} w-auto object-contain select-none`}
          loading="eager"
        />
      </span>
      {showTagline && (
        <span className="hidden xl:flex flex-col leading-tight">
          <span className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66B] font-medium">
            De Autor
          </span>
          <span className="text-[11px] text-[#A3A3A3] tracking-wide">
            {storeSettings.tagline}
          </span>
        </span>
      )}
    </div>
  )
}
