/**
 * Құпиясөздің SHA-1 хеші — ТЕК браузерде Web Crypto API арқылы есептеледі.
 * crypto.subtle тек «қауіпсіз контексте» қолжетімді: https немесе localhost.
 * Ашық file:// арқылы жұмыс істемейді — сондықтан бөлек қате.
 */
export class InsecureContextError extends Error {
  constructor() {
    super('crypto.subtle қолжетімсіз: сайтты https немесе localhost (npm run dev) арқылы ашыңыз.')
    this.name = 'InsecureContextError'
  }
}

export function bytesToHex(buffer) {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()
}

export async function sha1Hex(text) {
  const subtle = globalThis.crypto?.subtle
  if (!subtle) throw new InsecureContextError()
  const data = new TextEncoder().encode(text)
  const digest = await subtle.digest('SHA-1', data)
  return bytesToHex(digest)
}
