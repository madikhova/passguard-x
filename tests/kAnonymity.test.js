import { describe, expect, it } from 'vitest'
import { sha1Hex } from '../src/lib/sha1.js'
import { crowdStats, findMatch, parseRangeResponse, PREFIX_SPACE, splitHash } from '../src/lib/kAnonymity.js'

describe('SHA-1 және хешті бөлу', () => {
  it('SHA-1-ді тапсырмадағыдай есептейді', async () => {
    expect(await sha1Hex('password')).toBe('5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8')
  })
  it('сыртқа дәл 5 таңба кетеді', () => {
    const { prefix, suffix } = splitHash('5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8')
    expect(prefix).toBe('5BAA6')
    expect(suffix).toBe('1E4C9B93F3F0682250B6CF8331B7EE68FD8')
    expect(prefix).toHaveLength(5)
  })
  it('хеш емес мәнді қабылдамайды', () => {
    expect(() => splitHash('password')).toThrow()
  })
  it('префикстер кеңістігі 16^5', () => {
    expect(PREFIX_SPACE).toBe(1048576)
  })
})

describe('жауапты талдау', () => {
  const text = [
    '1E4C9B93F3F0682250B6CF8331B7EE68FD8:3861493',
    '7F4DC8691A5FE11869FD3A3295C679657F4:12\r',
    'қоқыс',
    '0000000000000000000000000000000000A:0',
    '7f4dc8691a5fe11869fd3a3295c679657f4:3',
    '',
  ].join('\n')
  const { entries, skipped, padding } = parseRangeResponse(text)
  it('қоқыс пен padding-ті өткізіп, қайталауларды біріктіреді', () => {
    expect(entries).toHaveLength(2)
    expect(skipped).toBe(1)
    expect(padding).toBe(1)
    expect(findMatch(entries, '7F4DC8691A5FE11869FD3A3295C679657F4').count).toBe(15)
  })
  it('сәйкестікті жергілікті табады', () => {
    expect(findMatch(entries, '1E4C9B93F3F0682250B6CF8331B7EE68FD8').count).toBe(3861493)
    expect(findMatch(entries, 'F'.repeat(35))).toBeNull()
  })
  it('топ өлшемін есептейді', () => {
    const s = crowdStats(entries)
    expect(s.size).toBe(2)
    expect(s.topShare).toBeGreaterThan(0.99)
  })
})

import { parseLookupInput } from '../src/lib/kAnonymity.js'
describe('префикс бойынша іздеу', () => {
  it('44566 префиксін кез келген регистрде қабылдайды', () => {
    expect(parseLookupInput(' 44566 ')).toMatchObject({ ok: true, kind: 'prefix', prefix: '44566' })
    expect(parseLookupInput('5baa6')).toMatchObject({ ok: true, prefix: '5BAA6' })
  })
  it('толық хештен сыртқа тек префиксті алады', () => {
    const r = parseLookupInput('5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8')
    expect(r).toMatchObject({ ok: true, kind: 'hash', prefix: '5BAA6', suffix: '1E4C9B93F3F0682250B6CF8331B7EE68FD8' })
  })
  it('түсінікті қателер', () => {
    expect(parseLookupInput('').ok).toBe(false)
    expect(parseLookupInput('xyz12').error).toMatch(/0–9/)
    expect(parseLookupInput('1234').error).toMatch(/қазір 4/)
  })
})

describe('ашық API-дан хеш қою', () => {
  it('ашық диапазонда API жауабындағы «СУФФИКС:САН» жолы', () => {
    expect(parseLookupInput('0018A45C4D1DEF81644B54AB7F969B88D65:10', '44566')).toMatchObject({
      ok: true, kind: 'hash', prefix: '44566', suffix: '0018A45C4D1DEF81644B54AB7F969B88D65',
    })
  })
  it('ашық диапазонсыз суффикс — түсінікті қате', () => {
    expect(parseLookupInput('0018A45C4D1DEF81644B54AB7F969B88D65').error).toMatch(/35/)
  })
  it('кіші әріппен және бос орынмен жазылған толық хеш', () => {
    expect(parseLookupInput('5baa6 1e4c9b93f3f0682250b6cf8331b7ee68fd8')).toMatchObject({ ok: true, kind: 'hash', prefix: '5BAA6' })
  })
})

import { riskLevel } from '../src/lib/risk.js'
describe('қауіп деңгейі', () => {
  it('кездесу саны бойынша', () => {
    expect(riskLevel(0).id).toBe('none')
    expect(riskLevel(1).id).toBe('high')
    expect(riskLevel(500).id).toBe('very-high')
    expect(riskLevel(52256179).id).toBe('critical')
  })
})

import { readFileSync } from 'node:fs'
describe('44566 үшін нақты API жауабы', () => {
  const text = readFileSync(new URL('../scripts/range-44566-sample.txt', import.meta.url), 'utf8')
  const { entries, skipped } = parseRangeResponse(text)
  it('барлық жол талданды', () => {
    expect(entries).toHaveLength(30)
    expect(skipped).toBe(0)
  })
  it('API-дан қойылған жол өз хешін және санын табады', () => {
    const q = parseLookupInput('03D7965FD15243903E1176FB618502747AF:2078', '44566')
    const m = findMatch(entries, q.suffix)
    expect(m.count).toBe(2078)
    expect(riskLevel(m.count).id).toBe('critical')
  })
  it('толық хеш: 44566 + суффикс', () => {
    const q = parseLookupInput('4456600FCBBCA6C7798AACBE094460FC8B5D32AC')
    expect(findMatch(entries, q.suffix).count).toBe(88)
  })
})
