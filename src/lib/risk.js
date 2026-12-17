/**
 * Хештің ағып кетулер базасында кездесу саны бойынша қауіп деңгейі.
 * Кез келген кездесу — құпиясөз әшкереленген деген сөз; сан оны сөздік
 * шабуылында қаншалықты ерте байқап көретінін көрсетеді.
 */
export const RISK_LEVELS = Object.freeze([
  { id: 'none', min: 0, label: 'Төмен', note: 'базада табылмады (бірақ бұл беріктіктің кепілі емес)' },
  { id: 'high', min: 1, label: 'Жоғары', note: 'құпиясөз бұрын ағып кеткен — қолдануға болмайды' },
  { id: 'very-high', min: 11, label: 'Өте жоғары', note: 'көптеген ағып кетулерде кездеседі' },
  { id: 'critical', min: 1001, label: 'Сыни', note: 'ең жиі құпиясөздердің бірі — бірінші болып табылады' },
])

export function riskLevel(count) {
  const n = Number.isFinite(count) && count > 0 ? count : 0
  let level = RISK_LEVELS[0]
  for (const l of RISK_LEVELS) if (n >= l.min) level = l
  return level
}
