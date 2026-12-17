import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { crowdStats, findMatch, parseRangeResponse, splitHash } from '../lib/kAnonymity.js'
import { fetchRangeFromApi, fetchRangeFromFallback } from '../lib/leakSource.js'
import { useSettings } from './SettingsContext.jsx'

/**
 * Тексерудің ортақ күйі: нәтиже «Тексеру» бетінде де, «Серверге не кетті»
 * бетінде де керек, сондықтан ол контекстте тұр (қайталаусыз).
 *
 * МАҢЫЗДЫ: мұнда құпиясөз жоқ. Құпиясөз тек форманың жергілікті күйінде тұрады.
 * Мұнда префикс пен суффиксқа бөлінген дайын SHA-1 ғана келеді.
 *
 * Жауаптар кеші — тек жадта (useRef ішіндегі Map): бетті жаңартқаннан кейін
 * ол бос. localStorage/sessionStorage-қа ештеңе жазылмайды.
 */
const LeakCheckContext = createContext(null)

const ORDER = {
  auto: ['api', 'fallback'],
  api: ['api'],
  offline: ['fallback'],
}

export function describeError(err) {
  if (err?.name === 'TypeError') {
    return 'API-мен байланыс жоқ: желі қолжетімсіз, мекенжай бұғатталған немесе CSP тыйым салған'
  }
  return err?.message || 'Белгісіз қате'
}

async function loadRange({ prefix, mode, cache, signal, onCacheChange }) {
  const order = ORDER[mode] ?? ORDER.auto
  let firstError = null
  for (const source of order) {
    const cacheKey = `${source}:${prefix}`
    const fellBack = source !== order[0]
    const cached = cache.get(cacheKey)
    if (cached) {
      return { ...cached, fromCache: true, fellBack, fallbackReason: fellBack ? describeError(firstError) : null }
    }
    try {
      const raw = source === 'api' ? await fetchRangeFromApi(prefix, signal) : await fetchRangeFromFallback(prefix, signal)
      const parsed = parseRangeResponse(raw.text)
      const data = {
        source,
        prefix,
        url: raw.url,
        bytes: raw.bytes,
        ms: raw.ms,
        totalHashes: raw.totalHashes ?? null,
        entries: parsed.entries,
        skipped: parsed.skipped,
        padding: parsed.padding,
        fetchedAt: new Date().toISOString(),
      }
      cache.set(cacheKey, data)
      onCacheChange(cache.size)
      return { ...data, fromCache: false, fellBack, fallbackReason: fellBack ? describeError(firstError) : null }
    } catch (err) {
      if (err?.name === 'AbortError') throw err
      firstError = firstError ?? err
    }
  }
  throw firstError
}

export function LeakCheckProvider({ children }) {
  const { mode } = useSettings()
  const [query, setQuery] = useState(null) // { id, prefix, suffix }
  const [outcome, setOutcome] = useState(null) // { key, status, ... }
  const [cacheSize, setCacheSize] = useState(0)
  const [history, setHistory] = useState([]) // сессия журналы: тек префикс пен нәтиже, құпиясөзсіз
  const cacheRef = useRef(new Map())
  const idRef = useRef(0)
  const historyIdRef = useRef(0)

  const addHistory = useCallback((item) => {
    historyIdRef.current += 1
    const entry = { ...item, id: `h${historyIdRef.current}`, time: new Date().toLocaleTimeString('kk-KZ') }
    setHistory((prev) => [entry, ...prev].slice(0, 20))
  }, [])

  /** Диапазонды ортақ жүктеу (сол кешпен және режиммен) — «Префикс бойынша іздеу» беті үшін. */
  const lookupPrefix = useCallback(
    (prefix, signal) => loadRange({ prefix, mode, cache: cacheRef.current, signal, onCacheChange: setCacheSize }),
    [mode],
  )

  const requestKey = query ? `${query.id}:${mode}` : null

  // Сұрау — useEffect ішінде: жаңа тексеруде немесе режим ауысқанда іске қосылады.
  useEffect(() => {
    if (!query) return undefined
    const controller = new AbortController()
    const key = `${query.id}:${mode}`
    loadRange({
      prefix: query.prefix,
      mode,
      cache: cacheRef.current,
      signal: controller.signal,
      onCacheChange: setCacheSize,
    })
      .then((data) => {
        if (controller.signal.aborted) return
        setOutcome({ key, status: 'success', data })
        const match = findMatch(data.entries, query.suffix)
        addHistory({ kind: 'password', prefix: query.prefix, found: Boolean(match), count: match?.count ?? 0, source: data.source })
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === 'AbortError') return
        setOutcome({ key, status: 'error', error: describeError(err) })
      })
    return () => controller.abort()
  }, [query, mode, addHistory])

  /** Құпиясөзден есептелген SHA-1-ді тексеру (құпиясөздің өзі мұнда келмейді) */
  const check = useCallback((hash) => {
    const { prefix, suffix } = splitHash(hash)
    idRef.current += 1
    setQuery({ id: idRef.current, prefix, suffix, checkedAt: new Date().toISOString() })
  }, [])

  const retry = useCallback(() => {
    setQuery((q) => {
      if (!q) return q
      idRef.current += 1
      return { ...q, id: idRef.current }
    })
  }, [])

  const reset = useCallback(() => {
    setQuery(null)
    setOutcome(null)
  }, [])

  const clearCache = useCallback(() => {
    cacheRef.current.clear()
    setCacheSize(0)
  }, [])

  let status = 'idle'
  if (query) status = outcome?.key === requestKey ? outcome.status : 'loading'

  const result = useMemo(() => {
    if (status !== 'success' || !query) return null
    const data = outcome.data
    return {
      ...data,
      suffix: query.suffix,
      checkedAt: query.checkedAt,
      match: findMatch(data.entries, query.suffix),
      crowd: crowdStats(data.entries),
    }
  }, [status, outcome, query])

  const value = useMemo(
    () => ({
      status,
      query,
      result,
      error: status === 'error' ? outcome.error : null,
      cacheSize,
      history,
      addHistory,
      lookupPrefix,
      check,
      retry,
      reset,
      clearCache,
    }),
    [status, query, result, outcome, cacheSize, history, addHistory, lookupPrefix, check, retry, reset, clearCache],
  )

  return <LeakCheckContext.Provider value={value}>{children}</LeakCheckContext.Provider>
}

export function useLeakCheck() {
  const ctx = useContext(LeakCheckContext)
  if (!ctx) throw new Error('useLeakCheck-ті <LeakCheckProvider> ішінде шақыру керек')
  return ctx
}
