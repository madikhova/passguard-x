/**
 * Ағып кетулер бойынша тексерудегі k-anonymity.
 * Сыртқа SHA-1 хешінің тек алғашқы PREFIX_LENGTH (5) hex-таңбасы кетеді.
 * Сервер осы префикспен басталатын БАРЛЫҚ белгілі хештерді («топты») қайтарады,
 * ал қалған 35 таңба осы жерде, браузерде салыстырылады.
 */
export const PREFIX_LENGTH = 5
export const HASH_LENGTH = 40
export const SUFFIX_LENGTH = HASH_LENGTH - PREFIX_LENGTH
/** Барлық мүмкін префикстер саны: 16^5 = 1 048 576 */
export const PREFIX_SPACE = 16 ** PREFIX_LENGTH
/** Сервер ешқашан білмейтін хеш биттері: 35 hex × 4 бит = 140 бит */
export const HIDDEN_BITS = SUFFIX_LENGTH * 4

const HASH_RE = /^[0-9A-F]{40}$/
const PREFIX_RE = /^[0-9A-F]{5}$/
const LINE_RE = /^([0-9A-F]{35}):(\d+)$/i

export function isValidPrefix(prefix) {
  return typeof prefix === 'string' && PREFIX_RE.test(prefix)
}

export function splitHash(hash) {
  if (typeof hash !== 'string' || !HASH_RE.test(hash)) {
    throw new Error('Бас әріптегі 40 hex-таңбалы SHA-1 күтіледі')
  }
  return { prefix: hash.slice(0, PREFIX_LENGTH), suffix: hash.slice(PREFIX_LENGTH) }
}

/**
 * «СУФФИКС:САН» форматындағы жауапты жол-жолымен талдау.
 * Бүлінген жолдар өткізіледі (және саналады), қайталанулар біріктіріледі,
 * саны 0 жолдар — «padding» (жалған жазбалар), оларды көрсетпейміз.
 */
export function parseRangeResponse(text) {
  if (typeof text !== 'string') return { entries: [], skipped: 0, padding: 0 }
  const seen = new Map()
  let skipped = 0
  let padding = 0
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    const m = LINE_RE.exec(line)
    if (!m) {
      skipped += 1
      continue
    }
    const suffix = m[1].toUpperCase()
    const count = Number(m[2])
    if (!Number.isSafeInteger(count)) {
      skipped += 1
      continue
    }
    if (count === 0) {
      padding += 1
      continue
    }
    seen.set(suffix, (seen.get(suffix) ?? 0) + count)
  }
  const entries = Array.from(seen, ([suffix, count]) => ({ suffix, count }))
  return { entries, skipped, padding }
}

export function findMatch(entries, suffix) {
  const target = String(suffix).toUpperCase()
  return entries.find((e) => e.suffix === target) ?? null
}

/** «Топ» статистикасы — бір префикспен келген барлық хештер. */
export function crowdStats(entries) {
  let total = 0
  let max = 0
  for (const e of entries) {
    total += e.count
    if (e.count > max) max = e.count
  }
  return {
    size: entries.length,
    totalCount: total,
    maxCount: max,
    /** Ең жиі хештің үлесі: сервер «танымалдығы бойынша болжаса» */
    topShare: total > 0 ? max / total : 0,
  }
}

/**
 * Хеш енгізуін талдау («Префикс бойынша іздеу» беті және тексерудегі «SHA-1 хеш» режимі).
 * Ашық API-дан көшіруге болатынның бәрін түсінеді:
 *  - 5 hex                    → диапазон префиксі (мысалы 44566);
 *  - 40 hex                   → толық SHA-1 (бос орынмен, кез келген регистрде);
 *  - 35 hex немесе «СУФФИКС:САН» → https://api.pwnedpasswords.com/range/44566 жауабындағы жол;
 *                                  префикс ашық тұрған диапазоннан алынады (currentPrefix).
 * Кез келген жағдайда сыртқа тек префикс кетеді.
 */
export function parseLookupInput(raw, currentPrefix = null) {
  let value = String(raw ?? '').trim().toUpperCase()
  if (!value) return { ok: false, error: 'Хешті қойыңыз: префикс (5), SHA-1 (40) немесе API жауабындағы «СУФФИКС:САН» жолы.' }
  // API жауабындағы жол: «0018A45C4D1DEF81644B54AB7F969B88D65:10» — санын алып тастаймыз
  const line = /^([0-9A-F\s]+):\s*\d+$/.exec(value)
  if (line) value = line[1]
  value = value.replace(/\s+/g, '')
  if (!/^[0-9A-F]+$/.test(value)) {
    return { ok: false, error: 'Тек 0–9 және A–F он алтылық таңбалары рұқсат етілген (API жолының соңындағы «:сан» де болады).' }
  }
  if (value.length === PREFIX_LENGTH) return { ok: true, kind: 'prefix', prefix: value, suffix: null }
  if (value.length === HASH_LENGTH) {
    return { ok: true, kind: 'hash', prefix: value.slice(0, PREFIX_LENGTH), suffix: value.slice(PREFIX_LENGTH) }
  }
  if (value.length === SUFFIX_LENGTH) {
    if (!isValidPrefix(currentPrefix)) {
      return {
        ok: false,
        error: 'Бұл 35 таңбалы суффикс. Алдымен оның диапазонын (5 таңбалы префикс) ашыңыз немесе 40 таңбалы толық хешті қойыңыз.',
      }
    }
    return { ok: true, kind: 'hash', prefix: currentPrefix, suffix: value, fromSuffix: true }
  }
  return {
    ok: false,
    error: `5 таңба (префикс), 35 (API жауабындағы суффикс) немесе 40 (толық SHA-1) керек, қазір ${value.length}.`,
  }
}
