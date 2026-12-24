import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { storeSettings as defaultStoreSettings } from '../config/storeSettings'
import type { StoreSettings } from '../types/store'

interface StoreSettingsContextValue {
  settings: StoreSettings
  applyRemoteSettings: (remote: Partial<StoreSettings> | null | undefined) => void
}

const StoreSettingsContext = createContext<StoreSettingsContextValue>({
  settings: defaultStoreSettings,
  applyRemoteSettings: () => {},
})

export function StoreSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(defaultStoreSettings)

  const applyRemoteSettings = useCallback(
    (remote: Partial<StoreSettings> | null | undefined) => {
      if (!remote || typeof remote !== 'object') return
      setSettings((prev) => ({
        ...prev,
        ...remote,
        homeSections: {
          ...prev.homeSections,
          ...(remote.homeSections || {}),
        },
      }))
    },
    []
  )

  const value = useMemo(
    () => ({ settings, applyRemoteSettings }),
    [settings, applyRemoteSettings]
  )

  return (
    <StoreSettingsContext.Provider value={value}>
      {children}
    </StoreSettingsContext.Provider>
  )
}

export function useStoreSettings(): StoreSettings {
  return useContext(StoreSettingsContext).settings
}

export function useStoreSettingsUpdater() {
  return useContext(StoreSettingsContext).applyRemoteSettings
}
