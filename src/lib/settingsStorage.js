/**
 * B1-4 және B1-5 шаралары: localStorage-та ТЕК дереккөз режимі сақталады.
 * Онда құпиясөз де, хеш те, тексеру нәтижесі де жоқ.
 * Оқу — try/catch ішіндегі JSON.parse және құрылымды тексеру; қоқыс тазартылады.
 */
export const SETTINGS_KEY = 'passguard:settings'
export const MODES = Object.freeze(['auto', 'api', 'offline'])
export const DEFAULT_SETTINGS = Object.freeze({ version: 1, mode: 'auto' })

export function isValidSettings(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    value.version === 1 &&
    MODES.includes(value.mode) &&
    Object.keys(value).length === 2
  )
}

function getStorage(storage) {
  if (storage) return storage
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

/** @returns {{ settings: {version:number, mode:string}, wasReset: boolean }} */
export function loadSettings(storage) {
  const store = getStorage(storage)
  if (!store) return { settings: { ...DEFAULT_SETTINGS }, wasReset: false }
  try {
    const raw = store.getItem(SETTINGS_KEY)
    if (raw === null) return { settings: { ...DEFAULT_SETTINGS }, wasReset: false }
    const parsed = JSON.parse(raw)
    if (!isValidSettings(parsed)) throw new Error('bad structure')
    return { settings: { version: 1, mode: parsed.mode }, wasReset: false }
  } catch {
    try {
      store.removeItem(SETTINGS_KEY)
    } catch {
      /* сақтау орны қолжетімсіз — әдепкі баптаулармен жұмыс істейміз */
    }
    return { settings: { ...DEFAULT_SETTINGS }, wasReset: true }
  }
}

export function saveSettings(settings, storage) {
  const store = getStorage(storage)
  if (!store || !isValidSettings(settings)) return false
  try {
    store.setItem(SETTINGS_KEY, JSON.stringify({ version: 1, mode: settings.mode }))
    return true
  } catch {
    return false
  }
}
