import { useCallback, useEffect, useState } from 'react'

/**
 * public/ (немесе API) ішінен JSON-ды useEffect арқылы жүктеу.
 * - loading / error / data күйлері;
 * - AbortController беттен кеткенде немесе мекенжай өзгергенде сұрауды тоқтатады
 *   (алынып тасталған компонентте setState жоқ, жауаптар жарысы жоқ);
 * - validate — құрылымды тексеру: «бөтен» деректерге сенбейміз.
 * validate тұрақты болуы керек (компоненттен тыс жарияланған).
 */
export function useJson(url, validate) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({ key: null, data: null, error: null })
  const key = `${url}#${attempt}`

  useEffect(() => {
    const controller = new AbortController()
    fetch(url, { signal: controller.signal, credentials: 'omit' })
      .then((res) => {
        if (!res.ok) throw new Error(`Деректерді жүктеу мүмкін болмады (HTTP ${res.status})`)
        return res.json()
      })
      .then((data) => {
        if (validate && !validate(data)) throw new Error('Деректердің құрылымы дұрыс емес')
        setState({ key, data, error: null })
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setState({ key, data: null, error: err.message || 'Жүктеу қатесі' })
      })
    return () => controller.abort()
  }, [url, validate, key])

  const retry = useCallback(() => setAttempt((a) => a + 1), [])
  const loading = state.key !== key
  return {
    loading,
    data: loading ? null : state.data,
    error: loading ? null : state.error,
    retry,
  }
}
