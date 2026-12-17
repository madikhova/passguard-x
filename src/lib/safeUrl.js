/**
 * B1-2 шарасы: деректерден (JSON, API) келген сілтемелер хаттамалардың ақ тізімімен тексеріледі.
 * React {мәтінді} экрандайды, бірақ href ішіндегі мекенжайдың мағынасын ТЕКСЕРМЕЙДІ:
 * "javascript:alert(1)" жұмыс істейтін сілтеме болып қалар еді.
 */
export const ALLOWED_PROTOCOLS = Object.freeze(['http:', 'https:'])

export function safeUrl(raw) {
  if (typeof raw !== 'string') return null
  const value = raw.trim()
  if (!value) return null
  try {
    const url = new URL(value)
    return ALLOWED_PROTOCOLS.includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}
