import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import { LeakCheckProvider } from './context/LeakCheckContext.jsx'
import { SettingsProvider } from './context/SettingsContext.jsx'
import CheckPage from './pages/CheckPage.jsx'
import LearnPage from './pages/LearnPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import RangePage from './pages/RangePage.jsx'
import RequestPage from './pages/RequestPage.jsx'
import StrengthPage from './pages/StrengthPage.jsx'

/**
 * HashRouter: мекенжайлар /passguard-x/#/request түрінде. # белгісінен кейінгі бөлікті браузер
 * серверге жібермейді, сондықтан GitHub Pages әрқашан index.html қайтарады —
 * бөлімге тікелей сілтеме және F5 404 бермейді.
 */
export default function App() {
  return (
    <SettingsProvider>
      <LeakCheckProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<CheckPage />} />
              <Route path="range/:prefix?" element={<RangePage />} />
              <Route path="request" element={<RequestPage />} />
              <Route path="strength" element={<StrengthPage />} />
              <Route path="learn" element={<LearnPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </HashRouter>
      </LeakCheckProvider>
    </SettingsProvider>
  )
}
