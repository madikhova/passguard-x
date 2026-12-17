import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { formatNumber } from '../lib/format.js'
import { Empty } from './StatusBlock.jsx'

const PAGE = 50

/**
 * Диапазон хештерінің тізімі («топ»).
 * key — хеш суффиксінің өзі: ол бірегей және тұрақты (массив индексі емес).
 */
export default function HashList({ entries, prefix, mySuffix }) {
  const [filter, setFilter] = useState('')
  const [showAll, setShowAll] = useState(false)
  const normalized = filter.trim().toUpperCase()
  const filterInvalid = normalized !== '' && !/^[0-9A-F]+$/.test(normalized)

  const sorted = useMemo(
    () => [...entries].sort((a, b) => (b.suffix === mySuffix) - (a.suffix === mySuffix) || b.count - a.count),
    [entries, mySuffix],
  )
  const filtered = useMemo(
    () => (normalized && !filterInvalid ? sorted.filter((e) => e.suffix.includes(normalized)) : sorted),
    [sorted, normalized, filterInvalid],
  )
  const visible = showAll ? filtered : filtered.slice(0, PAGE)

  return (
    <div className="hash-list">
      <div className="hash-list__toolbar">
        <label className="search-field">
          <Search size={14} aria-hidden="true" />
          <span className="visually-hidden">Суффикс бойынша іздеу</span>
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Суффикс бойынша іздеу, мысалы 1E4C9"
            maxLength={35}
            aria-invalid={filterInvalid}
          />
        </label>
        <span className="pill">
          {formatNumber(filtered.length)} ішінен {formatNumber(visible.length)}
        </span>
      </div>
      {filterInvalid && <p className="field-errors">Хеште тек 0–9 және A–F таңбалары болады.</p>}
      {filtered.length === 0 ? (
        <Empty title="Ештеңе табылмады">Іздеу жолын өзгертіңіз.</Empty>
      ) : (
        <div className="table-scroll hash-table">
          <table>
            <thead>
              <tr>
                <th scope="col" className="col-n">#</th>
                <th scope="col">SHA-1 (префикс + суффикс)</th>
                <th scope="col" className="num">Кездесуі</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((e, n) => {
                const mine = e.suffix === mySuffix
                return (
                  <tr key={e.suffix} className={mine ? 'is-mine' : undefined}>
                    <td className="dim col-n">{n + 1}</td>
                    <td>
                      <code>
                        <span className="dim">{prefix}</span>
                        {e.suffix}
                      </code>
                      {mine && <span className="pill pill--danger">сәйкестік</span>}
                    </td>
                    <td className="num">{formatNumber(e.count)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {filtered.length > PAGE && (
        <button type="button" className="secondary-button" onClick={() => setShowAll((v) => !v)}>
          {showAll ? 'Жию' : `Барлығын көрсету (${formatNumber(filtered.length)})`}
        </button>
      )}
    </div>
  )
}
