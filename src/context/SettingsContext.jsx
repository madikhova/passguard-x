import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { loadSettings, MODES, saveSettings } from '../lib/settingsStorage.js'

/**
 * Баптаулар бірнеше бетте керек (мәзір, тексеру, анықтама),
 * сондықтан олар бір беттің күйінде емес, контекстте тұр.
 * localStorage-та тек дереккөз режимі сақталады — құпия ештеңе жоқ.
 */
const SettingsContext = createContext(null)

export const MODE_SHORT = Object.freeze({ auto: 'Авто', api: 'Тек API', offline: 'Офлайн' })

export const MODE_LABELS = Object.freeze({
  auto: 'Авто: API, қате болса — резервтік файл',
  api: 'Тек ашық API',
  offline: 'Офлайн: тек public/ ішіндегі файл',
})

// Модуль жүктелгенде бір рет оқимыз (useState инициализаторында емес: оны dev-режимде
// StrictMode екі рет шақырады, ал екінші шақыру қоқысты көрмей қалар еді).
const INITIAL = loadSettings()

export function SettingsProvider({ children }) {
  const initial = INITIAL
  const [mode, setModeState] = useState(initial.settings.mode)
  const [storageWasReset, setStorageWasReset] = useState(initial.wasReset)

  const setMode = useCallback((next) => {
    if (!MODES.includes(next)) return
    setModeState(next)
    saveSettings({ version: 1, mode: next })
  }, [])

  const dismissReset = useCallback(() => setStorageWasReset(false), [])

  // useMemo: мән-объект провайдердің әр рендерінде қайта жасалмайды,
  // сондықтан тұтынушылар бекер қайта салынбайды.
  const value = useMemo(
    () => ({ mode, setMode, storageWasReset, dismissReset }),
    [mode, setMode, storageWasReset, dismissReset],
  )
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings-ті <SettingsProvider> ішінде шақыру керек')
  return ctx
}
