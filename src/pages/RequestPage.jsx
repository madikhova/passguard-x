import { CheckCircle2, CloudUpload, HardDrive, HelpCircle, Network, Scale } from 'lucide-react'
import { Link } from 'react-router-dom'
import HashView from '../components/HashView.jsx'
import Panel from '../components/Panel.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { Empty, ErrorBox, Loading } from '../components/StatusBlock.jsx'
import { useLeakCheck } from '../context/LeakCheckContext.jsx'
import { formatBytes, formatNumber, formatPercent } from '../lib/format.js'
import { HIDDEN_BITS, PREFIX_LENGTH, PREFIX_SPACE, SUFFIX_LENGTH } from '../lib/kAnonymity.js'
import { FETCH_OPTIONS } from '../lib/leakSource.js'

/**
 * «Серверге не кетті» беті — тақырыптағы ең маңыздысы (тереңдету).
 * Сұраудың өзін көрсетеміз және құпиясөзді қалпына келтіруге
 * 5 таңба неге жеткіліксіз екенін түсіндіреміз.
 */
export default function RequestPage() {
  const { status, result, error, query, retry } = useLeakCheck()

  return (
    <>
      <SectionTitle
        eyebrow="PRIVACY MONITOR"
        title="Серверге не кетті"
        description="Соңғы тексерудің бүкіл желілік сұрауы. DevTools → Network қойындысымен салыстырыңыз: онда дәл осы көрінеді."
      />

      {status === 'idle' && (
        <Panel>
          <Empty title="Әлі сұрау болған жоқ" icon={Network}>
            <Link to="/">«Құпиясөзді тексеру»</Link> бетінде тексеріп, осында қайта оралыңыз.
          </Empty>
        </Panel>
      )}
      {status === 'loading' && <Loading>Сервер жауабын күтудеміз…</Loading>}
      {status === 'error' && (
        <ErrorBox title="Сұрау сәтсіз аяқталды" onRetry={retry}>
          {error}. Сәтсіз сұрауда да тек {query?.prefix} префиксі болды.
        </ErrorBox>
      )}

      {status === 'success' && result && (
        <>
          <div className="privacy-grid">
            <div className="privacy-card">
              <div className="privacy-card-icon" aria-hidden="true">
                <HardDrive size={19} />
              </div>
              <span className="eyebrow">БРАУЗЕРДЕ ҚАЛАДЫ</span>
              <h3>Құпиясөз және хештің {SUFFIX_LENGTH} таңбасы</h3>
              <p>Құпиясөз, толық SHA-1 және салыстыру нәтижесі қойындыдан шықпайды.</p>
              <HashView prefix={result.prefix} suffix={result.suffix} />
            </div>
            <div className="privacy-card sent-card">
              <div className="privacy-card-icon" aria-hidden="true">
                <CloudUpload size={19} />
              </div>
              <span className="eyebrow">СЫРТҚА КЕТЕДІ</span>
              <h3>{result.source === 'api' ? `Тек ${result.prefix} префиксі` : 'Ештеңе'}</h3>
              <p>
                {result.source === 'api'
                  ? `Сұрау мекенжайындағы ${PREFIX_LENGTH} hex-таңба. Денесіз, cookies және Referer-сіз.`
                  : 'Офлайн режимде файл өз сайтымыздан тұтас жүктеледі, префикс браузерде ізделеді.'}
              </p>
              <div className="privacy-status">
                <CheckCircle2 size={14} aria-hidden="true" /> Тақырып рұқсат еткені: префикстің 5 таңбасы
              </div>
            </div>
          </div>

          <Panel eyebrow="HTTP" title="Сұраудың өзі" icon={Network}>
            <pre className="code-block">
              {result.source === 'api'
                ? `${FETCH_OPTIONS.method} ${result.url}

Сұрау денесі     жоқ
Өз тақырыптары   жоқ
Cookies          жіберілмейді  (credentials: "${FETCH_OPTIONS.credentials}")
Referer          жіберілмейді  (referrerPolicy: "${FETCH_OPTIONS.referrerPolicy}")`
                : `${FETCH_OPTIONS.method} ${result.url}

Сұрау бөтен серверге емес, БІЗДІҢ сайтқа жіберіледі.
Сыртқа префикс те кетпейді.`}
            </pre>
            {result.fellBack && (
              <p className="micro-note">
                Бұған дейін API-ға жүгіну әрекеті болды ({result.fallbackReason}) — онда да тек префикс болды:{' '}
                {result.prefix}.
              </p>
            )}
            <div className="metric-grid">
              <div>
                <span>Жауаптағы жолдар</span>
                <strong>{formatNumber(result.entries.length)}</strong>
              </div>
              <div>
                <span>Өлшемі</span>
                <strong>{formatBytes(result.bytes)}</strong>
              </div>
              <div>
                <span>Уақыты</span>
                <strong>{result.fromCache ? 'кештен' : `${result.ms} мс`}</strong>
              </div>
              <div>
                <span>Алынып тасталды</span>
                <strong>
                  {result.skipped} қоқыс · {result.padding} padding
                </strong>
              </div>
            </div>
          </Panel>

          <WhyFiveIsEnough result={result} />
        </>
      )}

      <ComparisonTable />
    </>
  )
}

function WhyFiveIsEnough({ result }) {
  const { crowd } = result
  const perPrefixAvg = Math.round(1_000_000_000 / PREFIX_SPACE)
  return (
    <Panel eyebrow="ТЕРЕҢДЕТУ" title="Құпиясөзді қалпына келтіруге 5 таңба неге жеткіліксіз" icon={HelpCircle}>
      <ol className="reasons">
        <li>
          <strong>Префикс үлкен топқа ортақ.</strong> 16<sup>5</sup> = {formatNumber(PREFIX_SPACE)} префикс. Нақты
          базада әрқайсысының астында жүздеген хеш бар (≈ 1 млрд / 1 млн ≈ {formatNumber(perPrefixAvg)}). Бұл жауапта —{' '}
          <b>{formatNumber(crowd.size)}</b>: сервер олардың қайсысы сіздікі екенін, тіпті сіздікі бар-жоғын да білмейді.
        </li>
        <li>
          <strong>Қалған бөлігі жасырын.</strong> {SUFFIX_LENGTH} таңба = {HIDDEN_BITS} бит ешқайда кетпейді — 2
          <sup>{HIDDEN_BITS}</sup> нұсқаны іріктеу мүмкін емес.
        </li>
        <li>
          <strong>Хеш қайтымсыз.</strong> Префикс арқылы құпиясөзді есептеу мүмкін емес: құпиясөздерді іріктеп салыстыруға
          ғана болады, ал ол үшін бүкіл хеш керек.
        </li>
        <li>
          <strong>Жауап бәріне бірдей.</strong> Сол префикстегі кез келген құпиясөз дәл сондай жауап алады.
        </li>
      </ol>
      <div className="analysis-list">
        <strong>Шынын айтқанда: k-anonymity қай жерде әлсіз</strong>
        <div>
          <span className="tiny-bullet" />
          <span>
            «Танымалдығы бойынша» болжаса, сервер осы топтағы ең жиі хешті{' '}
            <b>{formatPercent(crowd.topShare)}</b> ықтималдықпен атайды
            {crowd.topShare > 0.5 ? ' — бұл көп: көршілердің арасында өте танымал құпиясөз бар.' : ' — болжау қиын.'}
          </span>
        </div>
        <div>
          <span className="tiny-bullet" />
          <span>Сервер IP-мекенжай мен уақытты көреді: осы жерден {result.prefix} тобындағы бір құпиясөз тексерілгенін біледі.</span>
        </div>
        <div>
          <span className="tiny-bullet" />
          <span>
            Жауап ұзындығы префикске байланысты. API жалған жолдар қоса алады (Add-Padding тақырыбы) — біздің талдағыш
            саны 0 жолдарды алып тастайды.
          </span>
        </div>
      </div>
    </Panel>
  )
}

const APPROACHES = [
  { id: 'plain', how: 'Құпиясөздің өзі', sees: 'Құпиясөзді толығымен', ok: false },
  { id: 'full-hash', how: 'Толық SHA-1', sees: 'Ағып кету базасындағы индексті — ағып кеткен құпиясөзді бірден біледі', ok: false },
  { id: 'prefix', how: 'SHA-1-дің 5 таңбасы (біздің тәсіл)', sees: '~1 млн топтың нөмірін, онда жүздеген көрші бар', ok: true },
  { id: 'offline', how: 'Тұтас файл (офлайн)', sees: 'Тек файлдың жүктелгенін', ok: true },
]

function ComparisonTable() {
  return (
    <Panel eyebrow="САЛЫСТЫРУ" title="Әртүрлі тәсілде сервер не біледі" icon={Scale}>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Не жібереміз</th>
              <th scope="col">Сервер не біледі</th>
              <th scope="col">Құпия ма</th>
            </tr>
          </thead>
          <tbody>
            {APPROACHES.map((r) => (
              <tr key={r.id}>
                <td>{r.how}</td>
                <td className="wrap">{r.sees}</td>
                <td>{r.ok ? <span className="pill pill--ok">иә</span> : <span className="pill pill--danger">жоқ</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="micro-note">
        Мұнда SHA-1 жарамды: хеш құпиясөзді сақтау тәсілі емес, іздеу индексі ретінде қызмет етеді. Құпиясөздерді тұзы бар
        баяу хешпен сақтау керек — Argon2id, bcrypt немесе PBKDF2.
      </p>
    </Panel>
  )
}
