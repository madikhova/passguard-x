import { Database, Hash, Layers, Search, ShieldAlert, TrendingUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import HashList from '../components/HashList.jsx'
import LeakReport from '../components/LeakReport.jsx'
import Notice from '../components/Notice.jsx'
import Panel from '../components/Panel.jsx'
import SafeLink from '../components/SafeLink.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import StatCard from '../components/StatCard.jsx'
import { Empty, ErrorBox, Loading } from '../components/StatusBlock.jsx'
import { describeError, useLeakCheck } from '../context/LeakCheckContext.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { formatBytes, formatNumber, formatPercent } from '../lib/format.js'
import { crowdStats, findMatch, isValidPrefix, parseLookupInput } from '../lib/kAnonymity.js'
import { API_BASE_URL } from '../lib/leakSource.js'

/** Ашық диапазондар мысалдары. key — префикстің өзі. */
const EXAMPLES = [
  { prefix: '44566', note: 'тапсырмадағы мысал' },
  { prefix: '5BAA6', note: 'мұнда «password»' },
  { prefix: '7C4A8', note: 'мұнда «123456»' },
  { prefix: '00000', note: 'ең алғашқысы' },
  { prefix: 'FFFFF', note: 'ең соңғысы' },
]

/**
 * «Префикс бойынша іздеу»: API-дың кез келген диапазонын ашық қарау,
 * мысалы https://api.pwnedpasswords.com/range/44566.
 * Префикс (5 hex) немесе дайын SHA-1 (40 hex) енгізуге болады: екінші жағдайда
 * сыртқа тек префикс кетеді, ал суффикс сәйкестігі осында ізделеді.
 * Префикс мекенжайда сақталады (#/range/44566) — бөлімге тікелей сілтеме беруге болады.
 * Толық хеш мекенжайға ТҮСПЕЙДІ — ол тек компонент күйінде сақталады.
 */
export default function RangePage() {
  const params = useParams()
  const navigate = useNavigate()
  const routePrefix = (params.prefix ?? '').toUpperCase()
  const prefix = isValidPrefix(routePrefix) ? routePrefix : null
  const badParam = Boolean(params.prefix) && !prefix

  // «Құпиясөзді тексеру» бетінен келген дайын хеш (router state — серверге жіберілмейді)
  const { state } = useLocation()
  const passedHash = prefix && typeof state?.hash === 'string' && state.hash.startsWith(prefix) ? state.hash : null
  const [input, setInput] = useState(passedHash ?? routePrefix)
  const [touched, setTouched] = useState(false)
  // енгізілген толық хештің суффиксі, тек жадта
  const [suffix, setSuffix] = useState(passedHash ? parseLookupInput(passedHash).suffix : null)
  const parsed = parseLookupInput(input, prefix)

  function handleSubmit(e) {
    e.preventDefault()
    setTouched(true)
    if (!parsed.ok) return
    setSuffix(parsed.suffix)
    navigate(`/range/${parsed.prefix}`)
  }

  return (
    <>
      <SectionTitle
        eyebrow="АШЫҚ ДЕРЕКТЕР"
        title="Префикс бойынша іздеу"
        description="Хештердің кез келген ашық диапазонын қарау: 5 таңбалы префиксті, толық SHA-1-ді немесе API жауабындағы жолды енгізіңіз. Сыртқа әрқашан тек префикс кетеді."
      />

      <div className="two-col">
        <Panel eyebrow="RANGE LOOKUP" title="Қай диапазонды ашамыз" icon={Search}>
          <form onSubmit={handleSubmit} noValidate>
            <div className={`field${touched && !parsed.ok ? ' field--invalid' : ''}`}>
              <label className="field-label" htmlFor="range-input">
                Префикс (5), SHA-1 (40) немесе API жауабындағы жол
              </label>
              <div className="input-wrap">
                <Hash size={15} className="input-icon" aria-hidden="true" />
                <input
                  id="range-input"
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value)
                    setTouched(true)
                  }}
                  placeholder="44566"
                  maxLength={64}
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={touched && !parsed.ok}
                  aria-describedby="range-error"
                />
              </div>
              <p id="range-error" className={touched && !parsed.ok ? 'field-errors' : 'field-hint'}>
                {touched && !parsed.ok
                  ? parsed.error
                  : parsed.ok && parsed.kind === 'hash'
                    ? parsed.fromSuffix
                      ? `${parsed.prefix} диапазонындағы жол: бұл хештің неше рет кездескенін көрсетеміз.`
                      : `Толық хеш: тек «${parsed.prefix}» кетеді, қалған 35 таңбаны жергілікті салыстырамыз.`
                    : prefix
                      ? `${prefix} диапазоны ашық: API жауабындағы жолды қоюға болады, мысалы «СУФФИКС:САН».`
                      : 'Регистр маңызды емес. Префикс бет мекенжайында сақталады, толық хеш — жоқ.'}
              </p>
            </div>
            <button type="submit" className="primary-button full-button">
              <Search size={16} aria-hidden="true" /> {parsed.ok && parsed.kind === 'hash' ? 'Хешті тексеру' : 'Диапазонды ашу'}
            </button>
          </form>

          <div className="chips" aria-label="Мысалдар">
            {EXAMPLES.map((ex) => (
              <Link
                key={ex.prefix}
                to={`/range/${ex.prefix}`}
                className={`chip${ex.prefix === prefix ? ' chip--active' : ''}`}
                onClick={() => {
                  setInput(ex.prefix)
                  setSuffix(null)
                  setTouched(false)
                }}
              >
                <code>{ex.prefix}</code> <span>{ex.note}</span>
              </Link>
            ))}
          </div>
        </Panel>

        <Panel eyebrow="ҚАЛАЙ ЖҰМЫС ІСТЕЙДІ" title="Ашық range API" icon={Database}>
          <p className="body-copy">
            API таңдалған префикстегі барлық белгілі хештерді <code>СУФФИКС:САН</code> жолдары түрінде қайтарады. Деректер
            ашық: кез келген адам <code>{API_BASE_URL}44566</code> сияқты мекенжайды браузерде аша алады. Кілт пен тіркелу
            қажет емес. Дереккөз — Have I Been Pwned (Pwned Passwords).
          </p>
          <p className="body-copy">
            Бір префикс арқылы кімнің құпиясөзі тексерілгенін білу мүмкін емес: әр диапазонда жүздеген бөтен хеш бар.
          </p>
        </Panel>
      </div>

      {badParam && (
        <ErrorBox title="Мекенжай дұрыс емес">
          «{params.prefix}» — префикс емес. 0–9 және A–F таңбаларынан тұратын дәл 5 таңба керек, мысалы <Link to="/range/44566">44566</Link>.
        </ErrorBox>
      )}
      {!prefix && !badParam && (
        <Panel>
          <Empty title="Диапазон таңдалмаған" icon={Layers}>
            Префиксті енгізіңіз немесе мысалды басыңыз — мысалы <code>44566</code>.
          </Empty>
        </Panel>
      )}
      {prefix && <RangeResult key={prefix} prefix={prefix} suffix={suffix} />}
    </>
  )
}

/** Диапазонды жүктеу: useEffect ішіндегі fetch, AbortController арқылы тоқтату, loading/error/empty. */
function RangeResult({ prefix, suffix }) {
  const { lookupPrefix, addHistory } = useLeakCheck()
  const { mode } = useSettings()
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({ key: null })
  const key = `${prefix}:${mode}:${attempt}`

  useEffect(() => {
    const controller = new AbortController()
    lookupPrefix(prefix, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setState({ key, status: 'success', data })
        const match = suffix ? findMatch(data.entries, suffix) : null
        addHistory({
          kind: 'prefix',
          prefix,
          hasHash: Boolean(suffix),
          found: Boolean(match),
          count: suffix ? (match?.count ?? 0) : data.entries.length,
          source: data.source,
        })
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === 'AbortError') return
        setState({ key, status: 'error', error: describeError(err) })
      })
    return () => controller.abort()
  }, [key, prefix, suffix, lookupPrefix, addHistory])

  if (state.key !== key) return <Loading>{prefix} диапазоны жүктелуде…</Loading>
  if (state.status === 'error') {
    return (
      <ErrorBox title="Диапазон жүктелмеді" onRetry={() => setAttempt((a) => a + 1)}>
        {state.error}
      </ErrorBox>
    )
  }

  const { data } = state
  const crowd = crowdStats(data.entries)
  const match = suffix ? findMatch(data.entries, suffix) : null
  const top = data.entries.reduce((best, e) => (!best || e.count > best.count ? e : best), null)

  return (
    <>
      {data.fellBack && (
        <Notice tone="warn" title="API қолжетімсіз — резервтік файл көрсетілді">
          {data.fallbackReason}. Резервтік жиын шағын, онда барлық префикс жоқ.
        </Notice>
      )}

      {suffix && (
        <LeakReport
          prefix={prefix}
          suffix={suffix}
          match={match}
          source={data.source}
          url={data.url}
          lines={data.entries.length}
          ms={data.ms}
          fromCache={data.fromCache}
        />
      )}

      <div className="stat-grid">
        <StatCard label="Диапазондағы хештер" value={formatNumber(crowd.size)} note={`префикс ${prefix}`} icon={Layers} />
        <StatCard
          label="Барлық қайталану"
          value={formatNumber(crowd.totalCount)}
          note="барлық жолдардың қосындысы"
          icon={TrendingUp}
          tone="purple"
        />
        <StatCard
          label="Ең жиі кездесетін"
          value={top ? formatNumber(top.count) : '—'}
          note={top ? `барлық қайталанудың ${formatPercent(crowd.topShare)}` : 'диапазон бос'}
          icon={ShieldAlert}
          tone="red"
        />
        <StatCard
          label="Дереккөз"
          value={data.source === 'api' ? 'HIBP API' : 'Файл'}
          note={data.fromCache ? 'жадтағы кештен' : `${data.ms} мс · ${formatBytes(data.bytes)}`}
          icon={Database}
          tone="green"
        />
      </div>

      <Panel
        eyebrow={`RANGE ${prefix}`}
        title="Диапазон хештері"
        action={
          data.source === 'api' ? (
            <SafeLink href={data.url}>API жауабын ашу</SafeLink>
          ) : (
            <span className="pill">резервтік файл</span>
          )
        }
      >
        {data.entries.length === 0 ? (
          <Empty title="Диапазон бос">
            {data.source === 'fallback'
              ? `Резервтік файлда ${prefix} префиксті хеш жоқ. Байланыс болғанда дереккөзді API-ға ауыстырыңыз.`
              : `Дереккөз ${prefix} префиксті бірде-бір хеш қайтармады.`}
          </Empty>
        ) : (
          <HashList entries={data.entries} prefix={prefix} mySuffix={suffix} />
        )}
      </Panel>
    </>
  )
}
