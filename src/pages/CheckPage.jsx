import { Activity, ArrowRight, Hash, Layers, Lock, RotateCcw, ScanSearch, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import HashList from '../components/HashList.jsx'
import HistoryList from '../components/HistoryList.jsx'
import LeakReport from '../components/LeakReport.jsx'
import Notice from '../components/Notice.jsx'
import Panel from '../components/Panel.jsx'
import PasswordField from '../components/PasswordField.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import StatCard from '../components/StatCard.jsx'
import { Empty, ErrorBox, Loading } from '../components/StatusBlock.jsx'
import { useLeakCheck } from '../context/LeakCheckContext.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { formatNumber } from '../lib/format.js'
import { PREFIX_LENGTH } from '../lib/kAnonymity.js'
import { InsecureContextError, sha1Hex } from '../lib/sha1.js'
import { validatePassword } from '../lib/validation.js'

export default function CheckPage() {
  // Құпиясөз ТЕК осында, форманың жергілікті күйінде тұрады.
  // Ол контекстке, localStorage-қа, URL-ге және желіге түспейді.
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState(false)
  const [hashing, setHashing] = useState(false)
  const [hashError, setHashError] = useState(null)
  const formRef = useRef(null)
  const { status, result, error, check, retry, reset, history, cacheSize, clearCache } = useLeakCheck()
  const { setMode, mode } = useSettings()

  const validation = validatePassword(password)
  const showErrors = touched ? validation.errors : []
  // РК2-дегі detectInput() сияқты: құпиясөз өрісіне SHA-1 (40 hex) қойылса, оны хеш ретінде тексеруді ұсынамыз.
  // Өздігінен ауыстырмаймыз: «12345» — префикс емес, жиі кездесетін құпиясөз де.
  const navigate = useNavigate()
  const looksLikeHash = /^\s*[0-9a-fA-F]{40}\s*$/.test(password)

  // Дайын хешті «Префикс бойынша іздеу» бетінде тексереміз: мекенжайға тек префикс түседі,
  // толық хеш router state арқылы беріледі (серверге жіберілмейді).
  function openAsHash() {
    const hash = password.trim().toUpperCase()
    setPassword('')
    navigate(`/range/${hash.slice(0, PREFIX_LENGTH)}`, { state: { hash } })
  }
  const busy = hashing || status === 'loading'
  const exposed = history.filter((h) => h.found).length

  async function handleSubmit(e) {
    e.preventDefault()
    setTouched(true)
    setHashError(null)
    if (!validation.ok) {
      formRef.current?.querySelector('input')?.focus()
      return
    }
    setHashing(true)
    try {
      check(await sha1Hex(password))
    } catch (err) {
      setHashError(err instanceof InsecureContextError ? err.message : 'Бұл браузерде SHA-1 есептеу мүмкін болмады.')
    } finally {
      setHashing(false)
    }
  }

  function handleClear() {
    setPassword('')
    setTouched(false)
    setHashError(null)
    reset()
  }

  return (
    <>
      <SectionTitle
        eyebrow="ПРОВЕРКА ПО УТЕЧКАМ · DATA BREACH CHECKER"
        title="Құпиясөзді тексеру"
        description={`Браузер SHA-1 есептеп, тек алғашқы ${PREFIX_LENGTH} таңбасын жібереді. Хештің қалған бөлігі осында, сіздің құрылғыңызда салыстырылады.`}
      />

      <div className="two-col two-col--wide">
        <Panel eyebrow="BREACH LOOKUP" title="Құпиясөзді тексеру" action={<span className="secure-label"><Lock size={12} /> ЖЕРГІЛІКТІ</span>}>
          <form ref={formRef} onSubmit={handleSubmit} noValidate>
            <PasswordField
              label="Құпиясөз"
              value={password}
              onChange={(v) => {
                setPassword(v)
                setHashError(null)
              }}
              onBlur={() => password && setTouched(true)}
              placeholder="Тестілік құпиясөзді енгізіңіз…"
              errors={showErrors}
              warnings={validation.warnings}
              hint="Көрсету үшін password немесе 123456 енгізіп көріңіз. Өзіңіз қолданатын құпиясөзді енгізбеңіз."
              autoFocus
            />
            {looksLikeHash && (
              <div className="notice detect-notice">
                <Hash size={16} aria-hidden="true" />
                <div>
                  <strong>Дайын SHA-1 хешке ұқсайды (40 таңба)</strong>
                  <span>Құпиясөз ретінде ол қайта хештеледі. Оны «Префикс бойынша іздеу» бетінде хеш ретінде тексеріп, неше рет кездескенін білуге болады.</span>
                </div>
                <button type="button" className="secondary-button" onClick={openAsHash}>
                  Хеш ретінде тексеру
                </button>
              </div>
            )}
            <div className="form-actions">
              <button type="submit" className="primary-button" disabled={busy}>
                <ScanSearch size={16} aria-hidden="true" />
                {hashing ? 'SHA-1 есептелуде…' : status === 'loading' ? 'Тексерілуде…' : 'Тексеру'}
              </button>
              <button type="button" className="secondary-button" onClick={handleClear}>
                <RotateCcw size={14} aria-hidden="true" /> Тазарту
              </button>
            </div>
          </form>

          {hashError && <ErrorBox title="Хеш есептелмеді">{hashError}</ErrorBox>}
          {status === 'loading' && <Loading>Қажетті префикстегі хештер сұралуда…</Loading>}
          {status === 'error' && (
            <ErrorBox
              title="Тексеру орындалмады"
              onRetry={retry}
              actions={
                mode !== 'offline' && (
                  <button type="button" className="secondary-button" onClick={() => setMode('offline')}>
                    Офлайн режим
                  </button>
                )
              }
            >
              {error}
            </ErrorBox>
          )}
          {status === 'success' && result && <Verdict result={result} />}
        </Panel>

        <Panel eyebrow="СЕССИЯ" title="Соңғы тексерулер" icon={Activity}>
          <div className="mini-stats">
            <div>
              <span>Тексеру</span>
              <strong>{history.length}</strong>
            </div>
            <div>
              <span>Табылды</span>
              <strong className={exposed ? 'text-danger' : undefined}>{exposed}</strong>
            </div>
            <div>
              <span>Кеш</span>
              <strong>{cacheSize}</strong>
            </div>
          </div>
          <HistoryList items={history} />
          {cacheSize > 0 && (
            <button type="button" className="text-button" onClick={clearCache}>
              Жадтағы кешті тазарту
            </button>
          )}
        </Panel>
      </div>

      {status === 'success' && result && (
        <>
          <div className="stat-grid">
            <StatCard label="«Топ» өлшемі" value={formatNumber(result.crowd.size)} note={`${result.prefix} префиксті хеш`} icon={Layers} />
            <StatCard
              label="Сіздің хешіңіздің кездесуі"
              value={result.match ? formatNumber(result.match.count) : '0'}
              note={result.match ? 'рет ағып кетулерде' : 'сәйкестік жоқ'}
              icon={result.match ? ShieldAlert : ShieldCheck}
              tone={result.match ? 'red' : 'green'}
            />
            <StatCard
              label="Сыртқа кетті"
              value={result.source === 'api' ? `${PREFIX_LENGTH} таңба` : '0 таңба'}
              note={result.source === 'api' ? result.prefix : 'өз сайтымыздағы файл'}
              icon={Lock}
              tone="purple"
            />
          </div>
          <Panel eyebrow={`RANGE ${result.prefix}`} title="Префикс бойынша көршілер">
            {result.entries.length === 0 ? (
              <Empty title="Сервер бос тізім қайтарды">
                {result.source === 'fallback'
                  ? `Резервтік файлда ${result.prefix} префиксті хеш жоқ — бұл ${formatNumber(result.totalHashes ?? 0)} хештен тұратын демо-жиын.`
                  : `Дереккөз ${result.prefix} префиксті бірде-бір хешті білмейді.`}
              </Empty>
            ) : (
              <HashList entries={result.entries} prefix={result.prefix} mySuffix={result.suffix} />
            )}
          </Panel>
        </>
      )}

      <Notice title="Тексеру құпиялылықты қалай қорғайды">
        SHA-1 жергілікті есептеледі, серверге тек 5 таңбалы префикс кетеді, қалған 35 таңба браузерде салыстырылады.
        Сұраудың өзін <Link to="/request">«Серверге не кетті»</Link> бөлімінен көруге болады.
      </Notice>
    </>
  )
}

function Verdict({ result }) {
  const { match, source, fromCache, fellBack, fallbackReason } = result
  return (
    <>
      {fellBack && (
        <Notice tone="warn" title="API қолжетімсіз">
          {fallbackReason}. Резервтік демо-файлдағы нәтиже көрсетілді.
        </Notice>
      )}
      <LeakReport
        label="Құпиясөз"
        prefix={result.prefix}
        suffix={result.suffix}
        match={match}
        source={source}
        url={result.url}
        lines={result.entries.length}
        ms={result.ms}
        fromCache={fromCache}
      />
      {match && (
        <p className="micro-note">Бұл құпиясөзді қолданбаңыз. Егер ол бір жерде тұрса — ауыстырып, екі факторлы кіруді қосыңыз.</p>
      )}
      <div className="row-actions">
        <Link to="/request" className="text-link">
          Серверге не кетті <ArrowRight size={13} />
        </Link>
        {!match && (
          <Link to="/strength" className="text-link">
            Беріктікті талдау <ArrowRight size={13} />
          </Link>
        )}
      </div>
    </>
  )
}
