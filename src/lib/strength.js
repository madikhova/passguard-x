/**
 * Құпиясөз беріктігін үлгілер бойынша талдау (командалық кеңейту, 4-тақырып үлгілері).
 *
 * Екі баға қатар:
 *  1) Формальды энтропия = ұзындық × log2(алфавит өлшемі).
 *     Әр таңба кездейсоқ таңдалған деп есептейді — сондықтан «адами»
 *     құпиясөздердің беріктігін қатты асыра бағалайды.
 *  2) Үлгілерді ескерген баға: құпиясөз бөліктерге бөлінеді (сөздік сөзі,
 *     leet-ауыстырулар, пернетақта жолы, тізбек, қайталау, жыл, күн), әр бөлікке
 *     осы үлгілерді білетін шабуылдаушы неше әрекетте табатыны есептеледі.
 *     Шабуылдаушыға ең «арзан» бөліну динамикалық бағдарламалау арқылы табылады.
 *
 * Модель жеңілдетілген, оқу мақсатындағы: бұл бағдар, кепілдік емес.
 * Құпиясөз ешқайда жіберілмейді — бәрі браузерде есептеледі.
 */

export const KEYBOARD_ROWS = Object.freeze([
  '1234567890',
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  'йцукенгшщзхъ',
  'фывапролджэ',
  'ячсмитьбю',
  'qazwsxedcrfvtgbyhnujmikolp', // бағандар бойынша тік «жыландар»
])

const LEET = Object.freeze({
  '@': 'a',
  4: 'a',
  3: 'e',
  1: 'i',
  '!': 'i',
  0: 'o',
  $: 's',
  5: 's',
  7: 't',
  '+': 't',
  8: 'b',
})

const SEQUENCES = ['abcdefghijklmnopqrstuvwxyz', '0123456789', 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя']

export const PATTERN_LABELS = Object.freeze({
  dictionary: 'Сөздік сөзі / жиі құпиясөз',
  leet: 'Ауыстырулары бар сөз (leet: @→a, 0→o …)',
  reversed: 'Кері жазылған сөздік сөзі',
  keyboard: 'Пернетақта жолы',
  sequence: 'Тізбек',
  repeat: 'Қайталау',
  year: 'Жыл',
  date: 'Күн (дата)',
  bruteforce: 'Кездейсоқ таңбалар (толық іріктеу)',
})

const log2 = Math.log2

/** Нақты кездесетін таңба кластары бойынша алфавит өлшемі. */
export function charsetInfo(password) {
  const classes = []
  if (/[a-z]/.test(password)) classes.push({ id: 'lower', label: 'кіші латын әріптері', size: 26 })
  if (/[A-Z]/.test(password)) classes.push({ id: 'upper', label: 'бас латын әріптері', size: 26 })
  if (/[0-9]/.test(password)) classes.push({ id: 'digit', label: 'цифрлар', size: 10 })
  if (/[ -/:-@[-`{-~]/.test(password)) classes.push({ id: 'symbol', label: 'символдар мен бос орын', size: 33 })
  if (/[а-яёәғқңөұүһі]/i.test(password)) classes.push({ id: 'cyrillic', label: 'кирилл әріптері (қазақ әріптерімен)', size: 84 })
  // eslint-disable-next-line no-control-regex
  if (/[^\u0000-\u007Fа-яёәғқңөұүһі]/i.test(password)) classes.push({ id: 'other', label: 'басқа таңбалар', size: 100 })
  const size = classes.reduce((n, c) => n + c.size, 0)
  return { classes, size: Math.max(size, 1) }
}

/** Регистрдің неше нұсқасын іріктеу керек: password=1, Password/PASSWORD=2, әйтпесе көбірек. */
function caseFactor(token) {
  const letters = token.replace(/[^a-zа-яёәғқңөұүһі]/gi, '')
  if (!letters) return 1
  const upper = letters.replace(/[^A-ZА-ЯЁӘҒҚҢӨҰҮҺІ]/g, '').length
  const lower = letters.length - upper
  if (upper === 0) return 1
  if (lower === 0) return 2
  if (upper === 1 && /^[A-ZА-ЯЁӘҒҚҢӨҰҮҺІ]/.test(letters)) return 2
  // аралас регистр: бас әріптердің аз санын орналастыру тәсілдерінің саны
  let ways = 1
  const k = Math.min(upper, lower)
  for (let i = 1; i <= k; i++) ways = (ways * (letters.length - k + i)) / i
  return Math.max(2, ways)
}

function unleet(lower) {
  let changed = 0
  let out = ''
  for (const ch of lower) {
    if (Object.hasOwn(LEET, ch)) {
      out += LEET[ch]
      changed += 1
    } else out += ch
  }
  return { out, changed }
}

/** Сөздік құрамыз: сөз → орны (1 = ең жиі). */
export function buildDictionary(data) {
  const ranked = new Map()
  const add = (w) => {
    const word = String(w).toLowerCase()
    if (word.length >= 3 && !ranked.has(word)) ranked.set(word, ranked.size + 1)
  }
  for (const w of data?.passwords ?? []) add(w)
  for (const w of data?.words ?? []) add(w)
  return ranked
}

export function isValidDictionaryData(data) {
  return (
    !!data &&
    typeof data === 'object' &&
    Array.isArray(data.passwords) &&
    Array.isArray(data.words) &&
    [...data.passwords, ...data.words].every((w) => typeof w === 'string')
  )
}

function findDictionaryMatches(password, dict, out) {
  const lower = password.toLowerCase()
  const { out: unl } = unleet(lower)
  const n = password.length
  for (let i = 0; i < n; i++) {
    for (let j = i + 3; j <= n; j++) {
      const token = password.slice(i, j)
      const sub = lower.slice(i, j)
      const rank = dict.get(sub)
      if (rank) {
        out.push({ type: 'dictionary', i, j, token, word: sub, rank, guesses: rank * caseFactor(token) })
        continue
      }
      const subL = unl.slice(i, j)
      if (subL !== sub && dict.has(subL)) {
        const swaps = unleet(sub).changed
        out.push({
          type: 'leet',
          i,
          j,
          token,
          word: subL,
          rank: dict.get(subL),
          guesses: dict.get(subL) * caseFactor(token) * 2 ** Math.min(swaps, 4),
        })
        continue
      }
      const rev = [...sub].reverse().join('')
      if (dict.has(rev)) {
        out.push({ type: 'reversed', i, j, token, word: rev, rank: dict.get(rev), guesses: dict.get(rev) * caseFactor(token) * 2 })
      }
    }
  }
}

function findRunMatches(password, alphabets, type, out) {
  const lower = password.toLowerCase()
  const n = lower.length
  for (const row of alphabets) {
    const both = [row, [...row].reverse().join('')]
    for (const [dir, line] of both.entries()) {
      let i = 0
      while (i < n) {
        let j = i + 1
        while (j <= n && line.includes(lower.slice(i, j))) j++
        const end = j - 1 // lower.slice(i,end) — осы «жолдағы» ең ұзын бөлік
        if (end - i >= 3) {
          const token = password.slice(i, end)
          const len = end - i
          const obviousStart = type === 'sequence' && ['a', '0', '1', 'z', '9', 'а', 'я'].includes(lower[i])
          const starts = type === 'keyboard' ? alphabets.length * 10 : obviousStart ? 4 : line.length
          out.push({
            type,
            i,
            j: end,
            token,
            guesses: starts * len * (dir === 1 ? 2 : 1) * caseFactor(token),
          })
          i = end
        } else i += 1
      }
    }
  }
}

function charPool(ch) {
  if (/[0-9]/.test(ch)) return 10
  if (/[a-z]/i.test(ch)) return 26
  if (/[а-яёәғқңөұүһі]/i.test(ch)) return 42
  return 33
}

function findRepeatMatches(password, out) {
  // бір таңба қатарынан: aaaa, 1111, !!!!
  const single = /(.)\1{2,}/gu
  for (const m of password.matchAll(single)) {
    out.push({ type: 'repeat', i: m.index, j: m.index + m[0].length, token: m[0], guesses: charPool(m[1]) * m[0].length })
  }
  // блок қайталауы: abcabc, 1212
  const block = /(.{2,}?)\1+/gu
  for (const m of password.matchAll(block)) {
    const base = m[1]
    const times = m[0].length / base.length
    if (new Set(base).size === 1) continue
    const baseGuesses = Math.min(charsetInfo(base).size ** base.length, 1e12)
    out.push({ type: 'repeat', i: m.index, j: m.index + m[0].length, token: m[0], guesses: baseGuesses * times })
  }
}

function findDateMatches(password, out) {
  for (const m of password.matchAll(/(?:19[5-9]\d|20[0-3]\d)/g)) {
    out.push({ type: 'year', i: m.index, j: m.index + 4, token: m[0], guesses: 90 })
  }
  // 02.07.2007, 02072007, 2-7-07, 020707
  const dateRe = /(\d{1,2})([./-]?)(\d{1,2})\2(\d{4}|\d{2})/g
  for (let start = 0; start < password.length; start++) {
    dateRe.lastIndex = start
    const m = dateRe.exec(password)
    if (!m || m.index !== start) continue
    const d = Number(m[1])
    const mo = Number(m[3])
    if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12 && m[0].length >= 6) {
      out.push({ type: 'date', i: m.index, j: m.index + m[0].length, token: m[0], guesses: 366 * (m[4].length === 4 ? 90 : 100) * (m[2] ? 3 : 1) })
    }
  }
}

export function findMatches(password, dict) {
  const matches = []
  if (dict) findDictionaryMatches(password, dict, matches)
  findRunMatches(password, KEYBOARD_ROWS, 'keyboard', matches)
  findRunMatches(password, SEQUENCES, 'sequence', matches)
  findRepeatMatches(password, matches)
  findDateMatches(password, matches)
  return matches
}

/** Бит бойынша деңгей — екі бағаға ортақ, оларды салыстыру үшін. */
export function scoreFromBits(bits) {
  if (bits < 28) return { level: 0, label: 'өте әлсіз' }
  if (bits < 36) return { level: 1, label: 'әлсіз' }
  if (bits < 60) return { level: 2, label: 'орташа' }
  if (bits < 80) return { level: 3, label: 'сенімді' }
  return { level: 4, label: 'өте сенімді' }
}

/** Шабуылдаушы жылдамдығы, секундына әрекет. */
export const ATTACK_SCENARIOS = Object.freeze([
  { id: 'online', label: 'Шектеуі бар кіру формасы арқылы онлайн іріктеу', rate: 10 },
  { id: 'slow', label: 'Ағып кеткен база бойынша офлайн, баяу хеш (bcrypt / PBKDF2)', rate: 1e4 },
  { id: 'fast', label: 'Ағып кеткен база бойынша офлайн, жылдам хеш (SHA-1), GPU', rate: 1e10 },
])

/** Орташа іріктеу уақытының log10 мәні: орта есеппен нұсқалардың жартысын іріктеу керек. */
export function crackTimeLog10(bits, rate) {
  return (bits - 1) * Math.log10(2) - Math.log10(rate)
}

export function analyzePassword(password, dict) {
  const n = password.length
  const { classes, size: pool } = charsetInfo(password)
  const formalBits = n * log2(pool)
  const bruteBitsPerChar = log2(pool)

  const matches = findMatches(password, dict)
  // DP: best[k] — алғашқы k таңбаны «түсіндіруге» қажет ең аз бит
  const best = new Array(n + 1).fill(Infinity)
  const choice = new Array(n + 1).fill(null)
  best[0] = 0
  const byEnd = new Map()
  for (const m of matches) {
    if (!byEnd.has(m.j)) byEnd.set(m.j, [])
    byEnd.get(m.j).push(m)
  }
  for (let k = 1; k <= n; k++) {
    best[k] = best[k - 1] + bruteBitsPerChar
    choice[k] = { type: 'bruteforce', i: k - 1, j: k, token: password[k - 1], guesses: pool }
    for (const m of byEnd.get(k) ?? []) {
      const bits = best[m.i] + log2(Math.max(m.guesses, 1))
      if (bits < best[k]) {
        best[k] = bits
        choice[k] = m
      }
    }
  }

  // бөлінуді қалпына келтіріп, көршілес «кездейсоқ» таңбаларды біріктіреміз
  const raw = []
  for (let k = n; k > 0; ) {
    const c = choice[k]
    raw.unshift(c)
    k = c.i
  }
  const segments = []
  for (const s of raw) {
    const last = segments[segments.length - 1]
    if (s.type === 'bruteforce' && last?.type === 'bruteforce') {
      last.j = s.j
      last.token += s.token
      last.bits += bruteBitsPerChar
    } else {
      segments.push({
        ...s,
        bits: s.type === 'bruteforce' ? bruteBitsPerChar : log2(Math.max(s.guesses, 1)),
        label: PATTERN_LABELS[s.type],
      })
    }
  }
  // Шабуылдаушы құпиясөздің неше бөліктен және қай ретпен құралғанын да табуы керек
  const structureBits = segments.length > 1 ? log2(segments.length) : 0
  const patternBits = n === 0 ? 0 : Math.min(formalBits, best[n] + structureBits)

  return {
    length: n,
    pool,
    classes,
    formalBits,
    patternBits,
    structureBits,
    segments,
    patternsFound: segments.filter((s) => s.type !== 'bruteforce').length,
    formalScore: scoreFromBits(formalBits),
    patternScore: scoreFromBits(patternBits),
    crack: ATTACK_SCENARIOS.map((sc) => ({
      ...sc,
      formalLog10: crackTimeLog10(formalBits, sc.rate),
      patternLog10: crackTimeLog10(patternBits, sc.rate),
    })),
  }
}
