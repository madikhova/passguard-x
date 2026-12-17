import { isValidPrefix } from './kAnonymity.js'

/** Ашық API мекенжайы (құпия емес). CSP-дағы connect-src-пен сәйкес болуы керек. */
export const API_BASE_URL = import.meta.env?.VITE_LEAK_API_URL || 'https://api.pwnedpasswords.com/range/'

/** public/ ішіндегі резервтік файл — интернетсіз және API-сыз жұмыс істейді. */
export const FALLBACK_PATH = 'data/leaks-sample.json'

export function fallbackUrl() {
  return `${import.meta.env?.BASE_URL ?? '/'}${FALLBACK_PATH}`
}

/** Сұрау параметрлері: cookies, Referer, дене және өз тақырыптары жоқ. */
export const FETCH_OPTIONS = Object.freeze({
  method: 'GET',
  credentials: 'omit',
  referrerPolicy: 'no-referrer',
  cache: 'no-store',
})

export class HttpError extends Error {
  constructor(status) {
    super(`Сервер HTTP ${status} қатесімен жауап берді`)
    this.name = 'HttpError'
    this.status = status
  }
}

function now() {
  return globalThis.performance?.now?.() ?? Date.now()
}

/** API-дан диапазонды сұрау. Сыртқа мекенжайдағы префикс қана кетеді. */
export async function fetchRangeFromApi(prefix, signal) {
  if (!isValidPrefix(prefix)) throw new Error('Хеш префиксі дұрыс емес')
  const url = `${API_BASE_URL}${prefix}`
  const started = now()
  const res = await fetch(url, { ...FETCH_OPTIONS, signal })
  if (!res.ok) throw new HttpError(res.status)
  const text = await res.text()
  return { source: 'api', url, text, bytes: new Blob([text]).size, ms: Math.round(now() - started) }
}

/** Резервтік файл құрылымын тексеру: { ranges: { "ABCDE": ["SUFFIX:COUNT", ...] } } */
export function isValidFallback(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false
  const { ranges } = data
  if (!ranges || typeof ranges !== 'object' || Array.isArray(ranges)) return false
  return Object.entries(ranges).every(
    ([k, v]) => isValidPrefix(k) && Array.isArray(v) && v.every((line) => typeof line === 'string'),
  )
}

/**
 * Резервтік режим: ӨЗ сайтымыздан файлды ТҰТАС жүктеп, префиксті өзімізде іздейміз.
 * Бұл режимде сыртқа префикс те кетпейді.
 */
export async function fetchRangeFromFallback(prefix, signal) {
  if (!isValidPrefix(prefix)) throw new Error('Хеш префиксі дұрыс емес')
  const url = fallbackUrl()
  const started = now()
  const res = await fetch(url, { ...FETCH_OPTIONS, cache: 'default', signal })
  if (!res.ok) throw new HttpError(res.status)
  let data
  try {
    data = await res.json()
  } catch {
    throw new Error('Резервтік файл бүлінген: бұл JSON емес')
  }
  if (!isValidFallback(data)) throw new Error('Резервтік файлдың құрылымы дұрыс емес')
  const lines = data.ranges[prefix] ?? []
  const text = lines.join('\n')
  const totalHashes = Object.values(data.ranges).reduce((n, arr) => n + arr.length, 0)
  return { source: 'fallback', url, text, bytes: new Blob([text]).size, ms: Math.round(now() - started), totalHashes }
}
