import { BookOpen, HelpCircle, TriangleAlert } from 'lucide-react'
import Panel from '../components/Panel.jsx'
import SafeLink from '../components/SafeLink.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { Empty, ErrorBox, Loading } from '../components/StatusBlock.jsx'
import { MODE_LABELS, useSettings } from '../context/SettingsContext.jsx'
import { useJson } from '../hooks/useJson.js'

const RESOURCES_URL = `${import.meta.env.BASE_URL}data/resources.json`

function isValidResources(data) {
  return (
    !!data &&
    Array.isArray(data.items) &&
    data.items.every(
      (it) =>
        it &&
        typeof it.id === 'string' &&
        typeof it.title === 'string' &&
        typeof it.summary === 'string' &&
        (it.url === undefined || typeof it.url === 'string'),
    )
  )
}

const FAQ = [
  {
    id: 'kanon',
    q: 'Бұл тапсырмада k-anonymity деген не?',
    a: 'Біз құпиясөзді де, оның хешін де жібермейміз — тек «топтың» нөмірін, яғни SHA-1-дің алғашқы 5 таңбасын жібереміз. Топта көптеген бөтен хеш бар, сондықтан сервер сіздің сұрауыңызды солардың кез келгенінің сұрауынан ажырата алмайды.',
  },
  {
    id: 'five',
    q: 'Префикстің 5 таңбасы құпиясөзді неге қалпына келтіруге мүмкіндік бермейді?',
    a: 'Префикстер шамамен миллион (16^5), әрқайсысының астында жүздеген хеш бар. Сервер олардың қайсысы сіздікі екенін білмейді, ал қалған 35 таңба (140 бит) браузерден ешқашан шықпайды.',
  },
  {
    id: 'sha1',
    q: 'SHA-1 әлсіз саналады. Мұнда ол неге жарамды?',
    a: 'Хеш құпиясөзді сақтау тәсілі емес, ағып кету базасынан іздеу индексі ретінде қызмет етеді. Құпиясөздерді тұзы бар баяу хешпен сақтау керек: bcrypt, scrypt, Argon2 немесе PBKDF2.',
  },
  {
    id: 'https',
    q: 'Ашық file:// арқылы тексеру неге жұмыс істемейді?',
    a: 'crypto.subtle тек қауіпсіз контексте — https немесе localhost арқылы қолжетімді. GitHub Pages-те және npm run dev режимінде бәрі дұрыс жұмыс істейді.',
  },
  {
    id: 'hash',
    q: 'Дайын хештің неше рет кездескенін қалай білемін?',
    a: '«Префикс бойынша іздеу» бетіне 40 таңбалы толық хешті қойыңыз. Немесе диапазонды ашып (мысалы 44566), API жауабындағы «СУФФИКС:САН» жолын қойыңыз. Нәтижеде: хеш табылды ма, неше рет кездеседі, қауіп деңгейі және API нәтижесі көрсетіледі.',
  },
  {
    id: 'cache',
    q: 'Жауаптар кеші қайда сақталады?',
    a: 'Тек қойынды жадында (контекст ішіндегі Map). Бетті жаңартқаннан кейін ол бос. localStorage-та тек таңдалған дереккөз режимі сақталады.',
  },
  {
    id: 'fallback',
    q: 'Резервтік режим деген не?',
    a: 'API қолжетімсіз болса, қосымша өз сайтымыздағы public/data/leaks-sample.json файлын оқиды. Салыстыру логикасы сол, бірақ деректер — шағын демо-жиын. Бұл режимде сыртқа префикс те кетпейді.',
  },
    {
    id: 'found',
    q: 'Құпиясөзім табылды. Енді не істеу керек?',
    a: 'Оны қолданатын барлық сайтта бірден ауыстырыңыз, жаңасын басқа жерде қайталамаңыз. Ұзын фразаны немесе құпиясөз менеджерін қолданыңыз және мүмкін болса екі факторлы аутентификацияны қосыңыз.',
  },
]

export default function LearnPage() {
  const { data, loading, error, retry } = useJson(RESOURCES_URL, isValidResources)
  const { mode } = useSettings()

  return (
    <>
      <SectionTitle
        eyebrow="ABOUT"
        title="Анықтама"
        description="Тексеру қалай жұмыс істейді, жиі қойылатын сұрақтарға жауаптар және оқуға арналған материалдар."
      />
      <div className="two-col">
        <Panel eyebrow="FAQ" title="Сұрақтар мен жауаптар" icon={HelpCircle}>
          <div className="faq">
            {FAQ.map((item) => (
              <details key={item.id}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </Panel>
        <Panel eyebrow="ДЕРЕККӨЗДЕР" title="Материалдар" icon={BookOpen}>
          <p className="micro-note">
            public/data/resources.json файлынан жүктеледі. Сілтемелер хаттамалардың ақ тізімінен өтеді: javascript: және data:
            жазбалары әдейі қалдырылған және бұғатталған түрде көрсетіледі.
          </p>
          {loading && <Loading>Материалдар жүктелуде…</Loading>}
          {error && (
            <ErrorBox title="Материалдар жүктелмеді" onRetry={retry}>
              {error}
            </ErrorBox>
          )}
          {data && data.items.length === 0 && <Empty title="Әзірге материал жоқ" />}
          {data && data.items.length > 0 && (
            <ul className="tool-list">
              {data.items.map((it) => (
                <li key={it.id} className="tool-row">
                  <div>
                    <strong>{it.url ? <SafeLink href={it.url}>{it.title}</SafeLink> : it.title}</strong>
                    <span>{it.summary}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      <Panel eyebrow="ШЕКТЕУЛЕР" title="Қосымша не істемейтіні туралы шынын айтқанда" icon={TriangleAlert}>
        <ul className="limitation-list">
          <li>Бұл статикалық сайт: браузердегі енгізу тексерісі — қорғаныс емес, ыңғайлылық. Нақты сервер бәрін қайта тексереді.</li>
          <li>Резервтік файл — нақты ағып кету базасы емес, демо-жиын (44566 диапазонынан басқа сандар ойдан алынған).</li>
          <li>Беріктік бағасы — жеңілдетілген оқу моделі.</li>
          <li>API сервері хеш префиксін, IP-мекенжайды және сұрау уақытын көреді.</li>
          <li>Қазіргі дереккөз: {MODE_LABELS[mode]}.</li>
        </ul>
      </Panel>
    </>
  )
}
