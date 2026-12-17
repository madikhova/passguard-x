import { Clock, Gauge, Lightbulb, ListTree } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Panel from '../components/Panel.jsx'
import PasswordField from '../components/PasswordField.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { Empty, ErrorBox, Loading } from '../components/StatusBlock.jsx'
import { useJson } from '../hooks/useJson.js'
import { formatDurationLog10, formatNumber } from '../lib/format.js'
import { analyzePassword, buildDictionary, isValidDictionaryData } from '../lib/strength.js'
import { MAX_PASSWORD_LENGTH } from '../lib/validation.js'

const DICT_URL = `${import.meta.env.BASE_URL}data/dictionary.json`
const fmtBits = (b) => b.toFixed(1).replace('.', ',')
const TONE = ['text-danger', 'text-danger', 'text-warn', 'text-safe', 'text-safe']

export default function StrengthPage() {
  const [password, setPassword] = useState('')
  const { data, loading, error, retry } = useJson(DICT_URL, isValidDictionaryData)
  const dict = useMemo(() => (data ? buildDictionary(data) : null), [data])

  const tooLong = password.length > MAX_PASSWORD_LENGTH
  const errors = tooLong ? [`Ең көбі ${MAX_PASSWORD_LENGTH} таңба.`] : []
  const analysis = useMemo(
    () => (dict && password && !tooLong ? analyzePassword(password, dict) : null),
    [dict, password, tooLong],
  )

  return (
    <>
      <SectionTitle
        eyebrow="КОМАНДАЛЫҚ КЕҢЕЙТУ"
        title="Беріктікті талдау"
        description="Формальды энтропия мен үлгілерді ескерген баға қатар: жиі құпиясөздер, сөздер, әріп ауыстыру, пернетақта жолдары, жылдар мен күндер."
      />
      <div className="two-col">
        <Panel eyebrow="LOCAL ANALYSIS" title="Талдауға арналған құпиясөз" icon={Gauge}>
          <form onSubmit={(e) => e.preventDefault()} noValidate>
            <PasswordField
              label="Құпиясөз"
              value={password}
              onChange={setPassword}
              errors={errors}
              placeholder="Мысалы, P@ssw0rd2007"
              hint="Талдау енгізу кезінде толығымен браузерде жүреді. Network қойындысында өз сайтымыздан dictionary.json бір рет қана жүктеледі."
            />
          </form>
          {loading && <Loading>Жиі құпиясөздер сөздігі жүктелуде…</Loading>}
          {error && (
            <ErrorBox title="Сөздік жүктелмеді" onRetry={retry}>
              {error}. Сөздіксіз үлгілер бойынша бағалау мүмкін емес.
            </ErrorBox>
          )}
          {dict && <p className="micro-note">Сөздік: {formatNumber(dict.size)} сөз бен жиі құпиясөз.</p>}
        </Panel>

        <Panel eyebrow="ҚОРЫТЫНДЫ" title="Екі баға">
          {analysis ? (
            <div className="score-pair">
              <ScoreRing title="Формальды" bits={analysis.formalBits} score={analysis.formalScore} />
              <ScoreRing title="Үлгілермен" bits={analysis.patternBits} score={analysis.patternScore} />
            </div>
          ) : (
            <Empty title="Құпиясөзді енгізіңіз" icon={Gauge}>
              P@ssw0rd2007, qwerty123 немесе кездейсоқ сөздерден тұратын фразаны енгізіп көріңіз.
            </Empty>
          )}
          {analysis && (
            <p className="micro-note">
              {analysis.length} таңба × log₂({analysis.pool}). Табылған үлгілер: {analysis.patternsFound}
              {analysis.formalBits - analysis.patternBits > 1
                ? ` — олар ${fmtBits(analysis.formalBits - analysis.patternBits)} битті «жеп қойды».`
                : '.'}
            </p>
          )}
        </Panel>
      </div>

      {analysis && <AnalysisView a={analysis} />}
    </>
  )
}

function ScoreRing({ title, bits, score }) {
  return (
    <div className="score">
      <div className={`score-ring ring-${score.level}`}>
        <div>
          <strong>{fmtBits(bits)}</strong>
          <span>бит</span>
        </div>
      </div>
      <div>
        <span className="eyebrow">{title.toUpperCase()}</span>
        <strong className={`strength-label ${TONE[score.level]}`}>{score.label}</strong>
      </div>
    </div>
  )
}

function AnalysisView({ a }) {
  return (
    <>
      <Panel eyebrow="ТАЛДАУ" title="Құпиясөз неден құралған" icon={ListTree}>
        <ul className="segments">
          {a.segments.map((s) => (
            <li key={`${s.type}-${s.i}-${s.j}`} className={`segment segment--${s.type}`}>
              <code>{s.token}</code>
              <span className="segment__label">{s.label}</span>
              {s.word && s.word !== s.token.toLowerCase() && <span className="dim">→ {s.word}</span>}
              {s.rank && <span className="dim">сөздікте № {formatNumber(s.rank)}</span>}
              <span className="segment__bits">{fmtBits(s.bits)} бит</span>
            </li>
          ))}
        </ul>
        {a.structureBits > 0 && (
          <p className="micro-note">
            + {fmtBits(a.structureBits)} бит: шабуылдаушы {a.segments.length} бөліктің ретін табуы керек.
          </p>
        )}
      </Panel>

      <Panel eyebrow="ІРІКТЕУ УАҚЫТЫ" title="Орта есеппен, табылғанға дейін" icon={Clock}>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Сценарий</th>
                <th scope="col">Формальды</th>
                <th scope="col">Үлгілермен</th>
              </tr>
            </thead>
            <tbody>
              {a.crack.map((c) => (
                <tr key={c.id}>
                  <td className="wrap">
                    {c.label}
                    <span className="dim block">{formatNumber(c.rate)} әрекет/с</span>
                  </td>
                  <td>{formatDurationLog10(c.formalLog10)}</td>
                  <td>
                    <b>{formatDurationLog10(c.patternLog10)}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel eyebrow="ҚОРЫТЫНДЫЛАР" title="Бұдан не шығады" icon={Lightbulb}>
        <ul className="limitation-list">
          <li>Формальды энтропия таңбаларды кездейсоқ деп есептеп, P@ssw0rd2007 сияқты «адами» құпиясөздердің беріктігін асыра бағалайды.</li>
          <li>Кездейсоқ сөздерден тұратын ұзындық қысқа құпиясөздегі «күрделі» таңбалардан көбірек береді.</li>
          <li>
            Жоғары балл да бұрын ағып кеткен құпиясөзді құтқармайды — оны <Link to="/">«Құпиясөзді тексеру»</Link> бөлімінде тексеріңіз.
          </li>
          <li>Модель оқу мақсатында: сөздікте бірнеше жүз сөз, үлгілердің бағасы шамамен алынған.</li>
        </ul>
      </Panel>
    </>
  )
}
