/**
 * Сандарды қазақша пішімдеу: мың сайын бос орын, мысалы 52 256 179.
 * Intl 'kk-KZ' кейбір браузерлерде үтір қояды, сондықтан топтауды өзіміз жасаймыз.
 */
export function formatNumber(n) {
  const value = Number(n)
  if (!Number.isFinite(value)) return String(n)
  const [int, frac] = Math.abs(value).toString().split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')
  return `${value < 0 ? '−' : ''}${grouped}${frac ? `,${frac}` : ''}`
}

export function formatPercent(share, digits = 1) {
  return `${(share * 100).toFixed(digits).replace('.', ',')} %`
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} Б`
  return `${(bytes / 1024).toFixed(1).replace('.', ',')} КБ`
}

/** Секундтың ондық логарифмінен уақыт — 2^200-де толып кетпеу үшін. */
export function formatDurationLog10(log10Seconds) {
  if (!Number.isFinite(log10Seconds) || log10Seconds < 0) return 'лезде'
  const s = 10 ** log10Seconds
  const units = [
    [60, 'сек', 1],
    [3600, 'мин', 60],
    [86400, 'сағ', 3600],
    [86400 * 365, 'күн', 86400],
  ]
  for (const [limit, label, div] of units) {
    if (s < limit) return `${Math.max(1, Math.round(s / div))} ${label}`
  }
  const years = s / (86400 * 365)
  if (years < 1000) return `${Math.round(years)} жыл`
  if (years < 1e6) return `${Math.round(years / 1000)} мың жыл`
  if (years < 1e9) return `${Math.round(years / 1e6)} млн жыл`
  return 'миллиард жылдан көп'
}
