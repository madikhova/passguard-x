import { describe, expect, it } from 'vitest'
import { safeUrl } from '../src/lib/safeUrl.js'
import { loadSettings, saveSettings, SETTINGS_KEY } from '../src/lib/settingsStorage.js'
import { validatePassword } from '../src/lib/validation.js'
import { isValidFallback } from '../src/lib/leakSource.js'

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial))
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    dump: () => Object.fromEntries(map),
  }
}

describe('B1-2: хаттамалардың ақ тізімі', () => {
  it.each(['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,x', 'vbscript:x', 'not a url', '', null])(
    '%s бұғатталады',
    (u) => expect(safeUrl(u)).toBeNull(),
  )
  it('https өткізіледі', () => {
    expect(safeUrl('https://example.com/a')).toBe('https://example.com/a')
  })
})

describe('B1-4/B1-5: localStorage', () => {
  it('қоқыс қосымшаны құлатпайды және тазартылады', () => {
    const s = memoryStorage({ [SETTINGS_KEY]: '{json емес' })
    const r = loadSettings(s)
    expect(r.wasReset).toBe(true)
    expect(r.settings.mode).toBe('auto')
    expect(s.getItem(SETTINGS_KEY)).toBeNull()
  })
  it('бөтен құрылым да тазартылады', () => {
    const s = memoryStorage({ [SETTINGS_KEY]: JSON.stringify({ version: 1, mode: 'auto', password: 'x' }) })
    expect(loadSettings(s).wasReset).toBe(true)
  })
  it('тек режимді сақтайды', () => {
    const s = memoryStorage()
    saveSettings({ version: 1, mode: 'offline' }, s)
    expect(s.dump()).toEqual({ [SETTINGS_KEY]: '{"version":1,"mode":"offline"}' })
    expect(loadSettings(s).settings.mode).toBe('offline')
  })
})
describe('B1-9: форманы тексеру', () => {
  it('бос құпиясөз — қате', () => expect(validatePassword('').ok).toBe(false))
  it('тым ұзын — қате', () => expect(validatePassword('a'.repeat(300)).ok).toBe(false))
  it('шетіндегі бос орын — қате емес, ескерту', () => {
    const r = validatePassword(' secretpass')
    expect(r.ok).toBe(true)
    expect(r.warnings.length).toBeGreaterThan(0)
  })
  it('тек цифрдан тұратын құпиясөз — ескерту', () => {
    const r = validatePassword('20072007')
    expect(r.ok).toBe(true)
    expect(r.warnings.some((w) => w.includes('цифр'))).toBe(true)
  })
  it('бір таңбаның қайталануы — ескерту', () => {
    const r = validatePassword('aaaaaaaa')
    expect(r.ok).toBe(true)
    expect(r.warnings.some((w) => w.includes('қайталану'))).toBe(true)
  })
})

describe('резервтік файл', () => {
  it('құрылымды тексереді', () => {
    expect(isValidFallback({ ranges: { '5BAA6': ['A:1'] } })).toBe(true)
    expect(isValidFallback({ ranges: { bad: [] } })).toBe(false)
    expect(isValidFallback([])).toBe(false)
  })
})

import { formatNumber } from '../src/lib/format.js'
describe('сандарды пішімдеу', () => {
  it('мың сайын бос орын', () => {
    expect(formatNumber(52256179)).toBe('52\u00a0256\u00a0179')
    expect(formatNumber(2078)).toBe('2\u00a0078')
    expect(formatNumber(10)).toBe('10')
  })
})
