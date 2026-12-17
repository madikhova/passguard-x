import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub-тағы репозиторий атауы. Репозиторий басқаша аталса — осында өзгертіңіз.
// Сайт мына мекенжайда болады: https://<owner>.github.io/<REPO_NAME>/
export const REPO_NAME = 'passguard-x'

/**
 * CSP тікелей index.html ішінде тұр (B1-8 шарасы). `npm run dev` режимінде Vite пен
 * React плагині жылдам қайта жүктеу үшін кіріктірілген (inline) скрипттер қосады,
 * оларды мұндай саясат бұғаттап тастайды. Сондықтан ТЕК dev-серверде meta-тегті
 * алып тастаймыз, ал жинақта (`npm run build`) ол сол күйінде қалады.
 * CSP жарияланған жинақта тексеріледі.
 */
function stripCspInDev() {
  return {
    name: 'strip-csp-in-dev',
    apply: 'serve',
    transformIndexHtml(html) {
      return html.replace(/<meta\s+http-equiv="Content-Security-Policy"[^>]*>\s*/i, '')
    },
  }
}

/**
 * GitHub Pages кез келген белгісіз жолға 404.html береді. Біз HashRouter (#/request)
 * қолданамыз, сондықтан F5 мен тікелей сілтемелер онсыз да жұмыс істейді. 404.html —
 * қосымша сақтық: біреу # белгісіз мекенжайды ашса, мысалы /passguard-x/request,
 * оны /passguard-x/#/request мекенжайына бағыттайды.
 */
function githubPages404(base) {
  return {
    name: 'github-pages-404',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: '404.html',
        source: `<!doctype html>
<html lang="kk">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; base-uri 'none'">
<title>PASSGUARD X — қайта бағыттау</title>
<script src="${base}spa-redirect.js" data-base="${base}"></script>
</head>
<body><noscript>Бет табылмады. <a href="${base}">Басты бетті</a> ашыңыз.</noscript></body>
</html>
`,
      })
    },
  }
}

export default defineConfig(({ command }) => {
  const base = command === 'build' ? `/${REPO_NAME}/` : '/'
  return {
    base,
    plugins: [react(), stripCspInDev(), githubPages404(base)],
    test: {
      include: ["tests/**/*.test.js"],
      environment: 'node',
    },
  }
})
