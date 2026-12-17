import { ShieldAlert, ShieldCheck } from 'lucide-react'
import { formatNumber } from '../lib/format.js'
import { riskLevel } from '../lib/risk.js'

const SOURCE = {
  api: 'Have I Been Pwned — Pwned Passwords API (range)',
  fallback: 'public/data/leaks-sample.json резервтік демо-файлы',
}

/**
 * Хешті тексеру қорытындысы — төрт сұрақ:
 * хеш табылды ма, неше рет кездеседі, қауіп деңгейі қандай, API не жауап берді.
 */
export default function LeakReport({ prefix, suffix, match, source, url, lines, ms, fromCache, label = 'Хеш' }) {
  const count = match?.count ?? 0
  const risk = riskLevel(count)
  const rawLine = match ? `${match.suffix}:${match.count}` : null
  return (
    <div className={`report ${match ? 'report--danger' : 'report--safe'}`}>
      <div className="report__head">
        {match ? <ShieldAlert size={22} aria-hidden="true" /> : <ShieldCheck size={22} aria-hidden="true" />}
        <div>
          <span className="big-count">{formatNumber(count)}</span>
          <strong>{match ? `${label} ағып кету базасында ${formatNumber(count)} рет кездеседі` : `${label} базада табылмады`}</strong>
        </div>
      </div>
      <dl className="report__rows">
        <div>
          <dt>Хеш табылды ма?</dt>
          <dd className={match ? 'text-danger' : 'text-safe'}>{match ? 'Иә' : 'Жоқ'}</dd>
        </div>
        <div>
          <dt>Неше рет кездеседі</dt>
          <dd>{formatNumber(count)}</dd>
        </div>
        <div>
          <dt>Қауіп деңгейі</dt>
          <dd>
            <span className={`risk risk--${risk.id}`}>{risk.label}</span> <span className="dim">— {risk.note}</span>
          </dd>
        </div>
        <div>
          <dt>API нәтижесі</dt>
          <dd>
            <code className="api-line">
              {rawLine ?? `жауапта ${suffix.slice(0, 8)}… суффиксі бар жол жоқ`}
            </code>
            <span className="dim block">
              GET {url} · {formatNumber(lines)} жол · {fromCache ? 'кештен' : `${ms} мс`}
            </span>
          </dd>
        </div>
        <div>
          <dt>Тексерілген SHA-1</dt>
          <dd>
            <code className="api-line">
              <mark className="hash__sent">{prefix}</mark>
              {suffix}
            </code>
          </dd>
        </div>
        <div>
          <dt>Дереккөз</dt>
          <dd>{SOURCE[source]}</dd>
        </div>
      </dl>
    </div>
  )
}
