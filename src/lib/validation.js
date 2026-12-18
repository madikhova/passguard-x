/**
 * Форманың енгізуін тексеру (B1-9 шарасы). Бұл пайдаланушыға ыңғайлылық,
 * қорғаныс емес: нақты сервер сол деректерді қайта тексеруге міндетті.
 */
export const MAX_PASSWORD_LENGTH = 256

export function validatePassword(value) {
  const errors = []
  const warnings = []
  if (typeof value !== 'string' || value.length === 0) {
    errors.push('Тексергіңіз келетін құпиясөзді енгізіңіз.')
    return { errors, warnings, ok: false }
  }
  if (value.length > MAX_PASSWORD_LENGTH) {
    errors.push(`Тым ұзын: ең көбі ${MAX_PASSWORD_LENGTH} таңба (қазір ${value.length}).`)
  }
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001F\u007F]/.test(value)) {
    errors.push('Құпиясөзде көрінбейтін басқару таңбалары бар — ол қате қойылған сияқты.')
  }
  if (/^\s|\s$/.test(value)) {
    warnings.push('Басында немесе соңында бос орын бар. Ол да хешке кіреді — құпиясөздің бөлігі екенін тексеріңіз.')
  }
  if (value.length < 6) {
    warnings.push('Құпиясөз 6 таңбадан қысқа: ағып кетулерде болмаса да, мұндайлар бірден табылады.')
  }
  if (/^\d+$/.test(value)) {
    warnings.push('Құпиясөз тек цифрдан тұрады: мұндай құпиясөздер бірінші болып іріктеледі.')
  }
  if (/^(.)\1+$/.test(value)) {
    warnings.push('Құпиясөз бір таңбаның қайталануынан тұрады: оны табу өте оңай.')
  }
  return { errors, warnings, ok: errors.length === 0 }
}