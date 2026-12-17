import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { analyzePassword, buildDictionary } from '../src/lib/strength.js'

const dict = buildDictionary(JSON.parse(readFileSync(new URL('../public/data/dictionary.json', import.meta.url), 'utf8')))

describe('үлгілер бойынша беріктікті талдау', () => {
  it('P@ssw0rd2007: формальды баға жоғары, үлгілер бойынша — төмен', () => {
    const a = analyzePassword('P@ssw0rd2007', dict)
    expect(a.formalBits).toBeGreaterThan(70)
    expect(a.patternBits).toBeLessThan(25)
    expect(a.segments.map((s) => s.type)).toEqual(expect.arrayContaining(['year']))
  })
  it('leet-ауыстырулар: Dr@g0n dragon ретінде танылады', () => {
    const a = analyzePassword('Dr@g0n', dict)
    expect(a.segments[0]).toMatchObject({ type: 'leet', word: 'dragon' })
  })
  it('qwerty123 — сөздік құпиясөзі', () => {
    const a = analyzePassword('qwerty123', dict)
    expect(a.patternBits).toBeLessThan(12)
  })
  it('пернетақта жолы және қайталау', () => {
    expect(analyzePassword('zxcvbnm', dict).segments.some((s) => ['keyboard', 'dictionary'].includes(s.type))).toBe(true)
    expect(analyzePassword('aaaaaaaa', dict).segments[0].type).toBe('repeat')
  })
  it('туған күн танылады', () => {
    const a = analyzePassword('02.07.2007', dict)
    expect(a.segments.some((s) => s.type === 'date')).toBe(true)
  })
  it('кездейсоқ құпиясөз энтропияны жоғалтпайды дерлік', () => {
    const a = analyzePassword('k9#Vq2!xLm8$Tz', dict)
    expect(a.formalBits - a.patternBits).toBeLessThan(10)
  })
  it('кездейсоқ сөздерден тұратын құпиясөз қысқа «күрделіден» күшті', () => {
    const phrase = analyzePassword('tiger-kitap-moon-otan-blue', dict)
    const short = analyzePassword('P@ss1!', dict)
    expect(phrase.patternBits).toBeGreaterThan(short.patternBits + 20)
  })
})

describe('қазақ әріптері', () => {
  it('қазақ әріптері алфавитке кіреді және «құпиясөз» сөздіктен табылады', () => {
    const a = analyzePassword('Құпиясөз2024', dict)
    expect(a.classes.some((c) => c.id === 'cyrillic')).toBe(true)
    expect(a.segments.some((s) => s.type === 'dictionary' && s.word === 'құпиясөз')).toBe(true)
  })
})
