# Git-тегі жұмыс жоспары: тармақтар, коммиттер, pull request

Емтихан талабы: **бір ортақ репозиторий, жұмыс тармақтар мен PR арқылы, әр PR-ды басқа қатысушы шолады. Әр қатысушыда кемінде 10 мағыналы коммит және 2 қабылданған PR болуы керек.** `fix`, `update` сияқты коммиттер есептелмейді.

Төменде жоба қадамдарға бөлінген. Әр қатысушы дайын жобадағы **өз** файлдарын репозиторийге қадам-қадаммен, өз қолымен және өз аккаунтынан көшіреді. Сонда тарих жұмыстың біртіндеп жүргенін көрсетеді, ал әркім өз бөлігін түсіндіре алады.

> Маңызды: коммитті оның авторы жасауы керек (`git config user.name` / `user.email` — өзіңіздікі). Бәрін бір компьютерден бір атпен жасамаңыз.

## Дайындық (репозиторий иесі — 1-қатысушы)

```bash
# 1. GitHub-та бос passguard-x репозиторийін жасау (Public), екі қатысушыны Collaborators-қа қосу
# 2. Settings → Pages → Source: GitHub Actions
# 3. Settings → Branches → main үшін Add rule: Require a pull request before merging, Require approvals: 1
git clone https://github.com/OWNER/passguard-x.git && cd passguard-x
```

Әр тармаққа ортақ цикл:

```bash
git switch main && git pull
git switch -c feature/атауы
# ... өзгерістер, бірнеше коммит ...
git push -u origin feature/атауы
# GitHub-та: Compare & pull request → Reviewers: басқа қатысушы → ол кодты қарап, пікір жазады, Approve → Merge
```

---

## 1-қатысушы — Аягөз (k-anonymity, контекст, «Құпиясөзді тексеру» беті)

**PR 1 — `chore/setup`**
1. `chore: Vite + React жобасын жасау, package.json және package-lock.json` — package.json, package-lock.json, vite.config.js (әзірге плагинсіз), CSP-сыз index.html, src/main.jsx, .gitignore
2. `chore: innerHTML және dangerouslySetInnerHTML-ге тыйым салатын ESLint қосу` — eslint.config.js
3. `docs: тақырыбы, треті және команда құрамы бар README` — README (жоба)

**PR 2 — `feature/hash-and-api`**
4. `feat(lib): crypto.subtle арқылы құпиясөздің SHA-1-і және қауіпсіз емес контекст қатесі` — src/lib/sha1.js
5. `feat(lib): хешті 5 таңбалы префикс пен суффиксқа бөлу` — src/lib/kAnonymity.js (splitHash, тұрақтылар)
6. `feat(lib): қоқыс пен padding-ті өткізіп, СУФФИКС:САН жауабын талдау` — parseRangeResponse, findMatch
7. `feat(lib): API-дан диапазонды cookies және Referer-сіз сұрау` — src/lib/leakSource.js (fetchRangeFromApi)
8. `test: SHA-1 және жауапты талдау тесттері` — tests/kAnonymity.test.js, vitest баптауы

**PR 3 — `feature/leak-context`**
9. `feat(context): LeakCheckContext — AbortController бар useEffect ішіндегі сұрау`
10. `feat(context): алынып тасталғаннан кейін setState-сіз loading/error/success күйлері`

**PR 4 — `feature/check-page`**
11. `feat(ui): көрсету/жасыру батырмасы бар басқарылатын құпиясөз өрісі` — PasswordField.jsx
12. `feat(lib): түсінікті хабарламалары бар форма тексерісі` — validation.js
13. `feat(page): «Құпиясөзді тексеру» беті: форма, қорытынды, топ өлшемі` — CheckPage.jsx, StatusBlock.jsx
14. `feat(ui): іздеуі бар жауап хештерінің тізімі, key — хеш суффиксі` — HashList.jsx
15. `feat(ui): тексеру қорытындысы — табылды ма, неше рет, қауіп деңгейі, API нәтижесі` — LeakReport.jsx, risk.js
16. `feat(page): құпиясөз өрісінде 40 таңбалы хешті тану және «Префикс бойынша іздеуге» жіберу` — CheckPage.jsx, RangePage.jsx

## 2-қатысушы — қаңқа, «Префикс бойынша іздеу», «Серверге не кетті», резервтік режим, кеш

**PR 5 — `feature/router-layout`**
1. `feat(router): HashRouter, бес бөлім және 404 беті` — App.jsx, NotFoundPage.jsx
2. `feat(ui): NavLink бар бүйір мәзір, жоғарғы жолақ және төменгі колонтитул` — Layout.jsx, SectionTitle.jsx, Panel.jsx
3. `style: негізгі стильдер, панельдер, телефонға бейімдеу` — styles.css (бірінші бөлігі)

**PR 6 — `feature/range-lookup`**
4. `feat(lib): енгізуді талдау — 5 hex префикс, толық SHA-1 немесе СУФФИКС:САН жолы` — parseLookupInput + тесттер
5. `feat(context): ортақ lookupPrefix функциясы және сессия журналы` — LeakCheckContext.jsx
6. `feat(page): #/range/44566 тікелей сілтемесі бар «Префикс бойынша іздеу»` — RangePage.jsx, HistoryList.jsx
7. `style: статистика карточкалары және мысал чиптері` — StatCard.jsx, styles.css

**PR 7 — `feature/request-page`**
8. `feat(ui): хештің жіберілген бөлігін белгілеу` — HashView.jsx
9. `feat(page): «Серверге не кетті» беті: сұраудың өзі және жауап` — RequestPage.jsx (RequestDetails)
10. `feat(page): 5 таңбаның құпиясөзді неге ашпайтынын түсіндіру` — WhyFiveIsEnough
11. `feat(page): k-anonymity шектеулері және тәсілдерді салыстыру кестесі` — ComparisonTable

**PR 8 — `feature/fallback-mode` және `feature/memory-cache`**
12. `feat(data): резервтік жиын мен сөздік генераторы, нақты 44566 жолдары` — scripts/*, public/data/leaks-sample.json
13. `feat(lib): файл құрылымын тексеретін public/ ішіндегі резервтік режим` — fetchRangeFromFallback, isValidFallback
14. `feat(context): Авто / Тек API / Офлайн режимдері` — SettingsContext.jsx, Layout ішіндегі ауыстырғыш
15. `feat(context): жауаптар кеші тек жадта (useRef ішіндегі Map) және оны тазарту батырмасы`

## 3-қатысушы — беріктікті талдау, анықтама, B1 гигиенасы, жариялау

**PR 9 — `feature/strength`**
1. `feat(lib): таңба кластары бойынша формальды энтропия (қазақ әріптерімен)` — charsetInfo, analyzePassword (formalBits)
2. `feat(lib): үлгілер: сөздік, leet, кері жазылған сөз` — findDictionaryMatches
3. `feat(lib): үлгілер: пернетақта, тізбектер, қайталаулар, жылдар, күндер`
4. `feat(lib): құпиясөзді динамикалық бағдарламалаумен ең жақсы бөлу` — analyzePassword
5. `feat(hooks): useJson — AbortController және құрылымды тексеру арқылы JSON жүктеу` — useJson.js
6. `feat(page): «Беріктікті талдау» беті: екі баға қатар және іріктеу уақыты` — StrengthPage.jsx
7. `test: беріктікті талдау тесттері` — tests/strength.test.js

**PR 10 — `feature/security-hygiene`**
8. `feat(security): сілтемелерге хаттамалардың ақ тізімі және rel=noopener` — safeUrl.js, SafeLink.jsx
9. `feat(security): қоқысты тазартатын localStorage-ты қауіпсіз оқу` — settingsStorage.js
10. `feat(security): index.html ішінде unsafe-inline-сыз CSP, тек dev-те өшіріледі` — index.html, vite.config.js
11. `test: B1 шараларының тесттері` — tests/hygiene.test.js

**PR 11 — `feature/learn-page` және `ci/pages`**
12. `feat(page): сұрақтары және resources.json материалдары бар анықтама` — LearnPage.jsx, resources.json
13. `ci: жинау, тесттер, npm audit және GitHub Pages-ке жариялау` — .github/workflows/deploy.yml, vite.config арқылы 404.html
14. `docs: README-дегі «Қауіпсіздік» бөлімі` — README

---

## №5 сұраққа арналған қақтығыс («Қақтығыс болған PR-ды көрсетіңіз»)

Қақтығыс әдетте өзі пайда болады (мысалы, үшеуі де `styles.css` немесе `README.md` өзгертеді). Болмаса, шынайы оқу қақтығысын жасаңыз:

1. 2-қатысушы мен 3-қатысушы өз тармақтарында `Layout.jsx` ішіндегі төменгі колонтитул жазуын өзгертеді.
2. Бірінші PR біріктіріледі, екіншісінде GitHub «This branch has conflicts» деп жазады.
3. Екінші PR авторы: `git switch main && git pull && git switch feature/... && git merge main` → `<<<<<<<` пен `>>>>>>>` арасында дұрыс мәтінді қолмен қалдырады → `npm run build` → `merge: колонтитул жазуындағы қақтығысты шешу` коммиті → push.

Қорғауда айтыңыз: екі тармақ та бір жолдарды өзгертті → қолмен біріктіру → біріктіргеннен кейін жинақты тексеру.

## Үлесті тексеру

```bash
git shortlog -sn          # әр қатысушының коммит саны (≥ 10)
```
**Pull requests → Closed** қойындысы: әркімде ≥ 2 merged PR, әрқайсысында басқа қатысушының Approve-ы бар.
