import { BookOpen, Gauge, Menu, Network, ScanSearch, ShieldCheck, TableProperties, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useLeakCheck } from '../context/LeakCheckContext.jsx'
import { MODE_LABELS, MODE_SHORT, useSettings } from '../context/SettingsContext.jsx'
import { MODES } from '../lib/settingsStorage.js'

export const NAV = [
  { to: '/', label: 'Құпиясөзді тексеру', icon: ScanSearch, end: true },
  { to: '/range', label: 'Префикс бойынша іздеу', icon: TableProperties },
  { to: '/request', label: 'Серверге не кетті', icon: Network },
  { to: '/strength', label: 'Беріктікті талдау', icon: Gauge },
  { to: '/learn', label: 'Анықтама', icon: BookOpen },
]

function currentTitle(pathname) {
  const item = NAV.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)))
  return item?.label ?? 'Табылмады'
}

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { mode, setMode, storageWasReset, dismissReset } = useSettings()
  const { cacheSize } = useLeakCheck()

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Мазмұнға өту
      </a>
      <aside className={`sidebar${open ? ' sidebar-open' : ''}`} aria-label="Мәзір">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <ShieldCheck size={20} />
          </div>
          <div>
            <strong>PASSGUARD X</strong>
            <span>DATA BREACH CHECKER</span>
          </div>
          <button type="button" className="icon-button mobile-close" onClick={() => setOpen(false)} aria-label="Мәзірді жабу">
            <X size={18} />
          </button>
        </div>
        <div className="side-label">БӨЛІМДЕР</div>
        <nav className="nav-list">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className="nav-link">
              <Icon size={17} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <label className="mode-select">
            <span className="side-label">ДЕРЕККӨЗ</span>
            <select value={mode} onChange={(e) => setMode(e.target.value)} title={MODE_LABELS[mode]}>
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {MODE_SHORT[m]}
                </option>
              ))}
            </select>
          </label>
          <div className="status-row">
            <span className="status-dot" aria-hidden="true" />
            <div>
              <strong>Құпиясөз браузерден шықпайды</strong>
              <span>Сыртқа — SHA-1-дің 5 таңбасы ғана</span>
            </div>
          </div>
        </div>
      </aside>
      {open && <button type="button" className="scrim" onClick={() => setOpen(false)} aria-label="Мәзірді жабу" />}

      <div className="main-area">
        <header className="topbar">
          <button type="button" className="icon-button mobile-menu" onClick={() => setOpen(true)} aria-label="Мәзірді ашу">
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            PASSGUARD X <span>/</span> <b>{currentTitle(pathname)}</b>
          </div>
          <div className="topbar-right">
            <span className="live-indicator" aria-hidden="true" />
            <span className="topbar-text">
              {MODE_SHORT[mode].toUpperCase()} · КЕШ {cacheSize}
            </span>
          </div>
        </header>

        {storageWasReset && (
          <div className="page-wrap page-wrap--tight">
            <div className="notice notice--warn" role="status">
              <div>
                <strong>Баптаулар қалпына келтірілді</strong>
                <span>localStorage ішіндегі деректер бүлінген еді, олар әдепкі мәндермен ауыстырылды.</span>
              </div>
              <button type="button" className="secondary-button" onClick={dismissReset}>
                Түсінікті
              </button>
            </div>
          </div>
        )}

        <main id="main" className="page-wrap" tabIndex={-1}>
          <Outlet />
        </main>
        <footer className="footer">
          <span>PASSGUARD X © 2026 · SDT1072 · «Проверка по утечкам»</span>
          <span>Оқу жобасы · құпиясөздер сақталмайды және жіберілмейді</span>
        </footer>
      </div>
    </div>
  )
}
