/**
 * public/ үшін деректер жасайды:
 *   public/data/dictionary.json   — беріктікті талдауға арналған сөздік;
 *   public/data/leaks-sample.json — API форматындағы резервтік демо-жиын.
 *
 * Іске қосу: node scripts/build-data.mjs
 *
 * Резервтік жиында:
 *  - scripts/common-passwords.mjs ішіндегі жиі құпиясөздердің нақты SHA-1 хештері
 *    (офлайн режимде «password» тексерісі сәйкестікті шын табуы үшін);
 *  - әр префикске сол префикстегі кездейсоқ «көршілер» қосылған,
 *    топ өлшемі көрінуі үшін;
 *  - көршілердің кездесу сандары ойдан алынған (детерминистік генератор);
 *  - 44566 диапазоны — API жауабының нақты алғашқы 30 жолы.
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { PASSWORDS, WORDS } from './common-passwords.mjs'

const out = new URL('../public/data/', import.meta.url)
mkdirSync(out, { recursive: true })

// детерминистік псевдокездейсоқ генератор (mulberry32): файл әр іске қосқанда өзгермеуі үшін
let seed = 20261217
function rand() {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const hex = (n) => Array.from({ length: n }, () => '0123456789ABCDEF'[Math.floor(rand() * 16)]).join('')
const sha1 = (s) => createHash('sha1').update(s, 'utf8').digest('hex').toUpperCase()

const unique = [...new Set(PASSWORDS)]
const ranges = {}
unique.forEach((pw, idx) => {
  const h = sha1(pw)
  const prefix = h.slice(0, 5)
  ranges[prefix] ??= []
  // тізімде неғұрлым жоғары болса, ойдан алынған кездесу саны соғұрлым көп
  const count = Math.max(50, Math.round(9_000_000 / (idx + 1) ** 1.3 + rand() * 1000))
  ranges[prefix].push(`${h.slice(5)}:${count}`)
})
// 44566 диапазоны — https://api.pwnedpasswords.com/range/44566 жауабының НАҚТЫ жолдары
// (алғашқы 30 жол, 2026 жылғы желтоқсан). Оған көршілер қоспаймыз.
const REAL = { '44566': readFileSync(new URL('./range-44566-sample.txt', import.meta.url), 'utf8').split(/\r?\n/).filter(Boolean) }
// 00000 мысалына арналған диапазон (тек ойдан алынған көршілер)
ranges['00000'] ??= []
for (const prefix of Object.keys(ranges)) {
  const neighbours = 4 + Math.floor(rand() * 12)
  for (let i = 0; i < neighbours; i++) {
    ranges[prefix].push(`${hex(35)}:${1 + Math.floor(rand() ** 3 * 5000)}`)
  }
  ranges[prefix].sort()
}
Object.assign(ranges, REAL)

const total = Object.values(ranges).reduce((n, a) => n + a.length, 0)
writeFileSync(
  new URL('leaks-sample.json', out),
  JSON.stringify(
    {
      note: 'PASSGUARD X оқу мақсатындағы резервтік жиыны. Формат API сияқты: СУФФИКС:САН. Жиі құпиясөздердің хештері нақты, олардың көршілері мен сандары ойдан алынған. 44566 диапазоны — API жауабының нақты алғашқы 30 жолы.',
      generatedBy: 'scripts/build-data.mjs',
      total,
      ranges,
    },
    null,
    1,
  ) + '\n',
)
writeFileSync(
  new URL('dictionary.json', out),
  JSON.stringify({ note: 'Оқу сөздігі: жиі құпиясөздер (танымалдығы кему ретімен) және сөздер.', passwords: unique, words: [...new Set(WORDS)] }, null, 1) + '\n',
)
console.log(`leaks-sample.json: ${Object.keys(ranges).length} префикс, ${total} хеш; dictionary.json: ${unique.length} + ${WORDS.length}`)
