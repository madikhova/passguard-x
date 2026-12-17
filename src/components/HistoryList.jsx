import { Activity } from 'lucide-react'
import { formatNumber } from '../lib/format.js'
import { Empty } from './StatusBlock.jsx'

/** Сессия журналы: тек жадта сақталады, құпиясөзсіз және толық хешсіз. key — жазба id-і. */
export default function HistoryList({ items, limit = 6 }) {
  if (items.length === 0) {
    return (
      <Empty title="Әзірге тексеру жоқ" icon={Activity}>
        Осы қойындыдағы соңғы тексерулер осында шығады.
      </Empty>
    )
  }
  return (
    <ul className="recent-list">
      {items.slice(0, limit).map((h) => (
        <li key={h.id} className="recent-row">
          <span className={`result-dot ${h.found ? 'danger' : h.kind === 'prefix' ? 'info' : 'safe'}`} aria-hidden="true" />
          <div>
            <strong>
              {h.kind === 'password' ? 'Құпиясөз' : h.hasHash ? 'Хеш' : 'Префикс'} · <code>{h.prefix}</code>
            </strong>
            <span>
              {h.time} · {h.source === 'api' ? 'API' : 'резервтік файл'}
            </span>
          </div>
          <b className={h.found ? 'text-danger' : 'text-muted'}>
            {h.kind === 'prefix' && !h.hasHash
              ? `${formatNumber(h.count)} хеш`
              : h.found
                ? `табылды ×${formatNumber(h.count)}`
                : 'сәйкестік жоқ'}
          </b>
        </li>
      ))}
    </ul>
  )
}
