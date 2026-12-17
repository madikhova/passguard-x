import { PREFIX_LENGTH } from '../lib/kAnonymity.js'

/** Белгіленген хеш: серверге не кетті (префикс) және браузерде не қалды. */
export default function HashView({ prefix, suffix }) {
  return (
    <code className="hash" aria-label={`Префикс ${prefix}, қалған ${suffix.length} таңба`}>
      <mark className="hash__sent" title={`Осы ${PREFIX_LENGTH} таңба серверге кетеді`}>
        {prefix}
      </mark>
      <span className="hash__kept" title="Тек браузерде қалады">
        {suffix}
      </span>
    </code>
  )
}
