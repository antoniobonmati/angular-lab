# Angular Lab

Public, free website that takes a visitor from beginner to expert in Angular 22, in three levels: predict, run, watch, understand.
Branches: `feat/design` → `feat/foundation` → `feat/first-lesson` → `feat/three-levels` (one slice each) · Delivery: one reviewed slice at a time, `ask-on-risk` · Test runner: Vitest through `ng test`, Playwright for browser journeys.

## Specs

- S1: "It should be to learn not only me but other people so i can deployed. I want to make it for everyone to learn".
- S2: "it must haves modules => signals, depency injection, routing, providers and all you can think about".
- S3: "depency injection throgh routes, component, how can we have 2 instance sometimes".
- S4: "Routing with share resources."
- S5: "Signal forms, every aspect you think is important in depth".
- S6: "I would like to deploy for free in Vercel or something like that I'm saying for the backend."
- S7: "It should be completely responsive with animations, transitions everything that you except from a web developer."
- S8: Location is a new repo, `~/IdeaProjects/angular-lab`. Shape: "Lab, then a capstone".
- S9: Backend is "Demo API only": data, delays and errors on purpose. Progress is saved in the visitor's browser. No accounts, no personal data.
- S10: Lessons are in English.
- S11: Practice is "Live demos + predict the result". No online editor.
- S12: "Compare a few mockups first": the owner picks a direction for home and lesson before any Angular code.
- S13 (assumption): reduced motion, keyboard access, AA contrast and dark mode are part of S7.
- S14: Direction chosen by the owner: "Injector map + opening question": "The tree design, with the home page starting on One step's guess-first question." Visual source: `design/angular-lab/01-injector-map.html`; the question's behavior and copy: the `.quiz` section of `03-one-step.html`, restyled with the Injector map tokens.
- S15 (technical decisions for T2): Angular 22.3, standalone, strict TypeScript, no UI library. `outputMode: "static"`, so every page is prerendered HTML. Route `/` is home, `/learn/:topic/:lesson` is a lesson, anything else is a not-found page. Topics and lessons come from one typed registry; a lesson that is not written yet is shown as not available, never as a working link. Page changes use the router's view transitions. Light and dark themes: follow the device until the visitor chooses, then remember it, with no flash of the wrong theme.
- S16 (first lesson runs real Angular): the lesson "One service, how many instances?" creates real `CartStore` objects through real Angular injectors; no simulated counts. Root only gives 1 instance; root and route give 2; root and component give 3; all three give 3, because nothing asks the route. Tests prove the same four results with real `Route.providers` and the real router.
- S17 (lesson flow, from `01-injector-map.html`): choose where the store is provided, predict 1, 2 or 3, run, see the tree with the traced lookups, read why, then press "Add item" and see which numbers move together. Changing a provider asks for a new prediction.
- S18 (depth): the lesson also explains lookup order, creation on first request, how long each instance lives, when two instances are a bug and when they are what you want. Every technical claim is checked against the installed Angular source or a test.
- S19 (saved progress): a lesson counts as done after its first run. Done lessons show on the home page and in the lesson list after a reload. If storage is unavailable, lessons still work.
- S20: "I want to add 3 layers first steps, consolidation and the one we have deep knowlege. Each one as the one we have with his own syllabus. The goal here is to go from begginer to an expert with Angular to build incredible stuff".
- S21 (syllabus, approved by the owner): each level has nine topics in three groups and its own final project. First steps has 30 lessons, Consolidation 35 (its last topic is Best practices, S25), Deep knowledge 47: its first 36, the nine additions approved earlier, and two from S27. The titles live in `src/app/curriculum/`, one file per level.
- S22 (starting point, chosen by the owner): "Basic HTML, CSS and JavaScript". First steps starts at Angular and teaches only the TypeScript it needs.
- S23 (navigation, chosen by the owner): "Home shows the levels, each has its page". Home keeps the opening question; each level page has its own topic map. Technical decision: a level lives at `/learn/:level`, and lesson addresses stay `/learn/:topic/:lesson`, so topic and lesson slugs are unique across levels.
- S24 (order): "first step by step but finished the one we had almost complete as guide". The written lesson is finished first and is the guide for the others; then First steps, topic by topic.
- S25: "ill add best practices to the consolidation like folder structure, and thinks like that". They are the topic Best practices, which replaces "A real project" and keeps its three lessons, so Consolidation stays at nine topics.
- S26 (Now build it, approved: "yeah add the now build it"): every lesson ends with "Now build it", a small task the visitor does in their own editor and project, with a hidden solution to compare. It says what to build and how to know it works. The solution opens and closes without JavaScript. The solution's code is proven by a test. It never changes saved progress. No online editor (S11).
- S27 (four lessons, approved with S26): "Create and run your first app", first in First steps, Your first component; "Sign in and stay signed in", after "Create, edit, delete" in Consolidation, Working with a server; "Find what is slow first", first in Deep knowledge, Performance; "Open a dialog from code", last in Deep knowledge, Components.
- S28 (three agents): "make 3 task so i can launch different agents one for each level". Each level has its own task file, branch, worktree and test port, and writing a lesson in one level changes no file that another level has to change.
- S29 (guide task for S26, in "One service, how many instances?"): a `NotesStore` service with a list of notes and a `Notes` component, shown twice on one page. First both show the same notes; then one line gives each its own.

## Tasks

In the order they are done; IDs are stable.

- [x] T1 (S7, S12) Three design directions, each with home and lesson. Route: parent inline. Commit: `docs: add three design directions`.
- [x] T2 (S1, S7, S10, S13-S15) Angular workspace, prerendering, design tokens, shell, theme, home page with the opening question and the topic map, view transitions, tests. Route: gentle-ai-worker. Commit: `feat: add the site foundation with home page, themes and tests`.
- [x] T3 (S9, S11, S15-S19) Lesson page, predict/run/explain, injector tree, code viewer, saved progress, and the first Providers lesson on top of them. Route: gentle-ai-worker. Commit: `feat: add the lesson page and the first providers lesson`.
- [x] T15 (S20-S23) Three levels: registry, level pages, home and lesson navigation. Route: parent inline. Commit: `feat: organize the curriculum in three levels`.
- [x] T16 (S24) Finish the guide lesson: its text uses the desktop width (L12). Route: parent inline. Commit: `fix: use the desktop width below the lesson's code`.
- [x] T25 (S26, S27, S29) "Now build it" as a shared lesson piece, used by the guide lesson; the four new lessons in the syllabus. Route: gentle-ai-worker (context backstop). Commit: `feat: end lessons with a task to build`.
- [x] T26 (S28) One curriculum file per level; tests that read the registry instead of repeating which lessons are written; a test port that can be chosen. Route: gentle-ai-worker (context backstop). Commit: `refactor: let each level grow on its own`.
- [ ] T27 (S22, S26-S28) Write First steps. Own agent: `odd/tasks/first-steps.md`.
- [ ] T28 (S25-S28) Write Consolidation. Own agent: `odd/tasks/consolidation.md`.
- [ ] T29 (S2-S6, S8, S9, S26-S28) Write Deep knowledge. Own agent: `odd/tasks/deep-knowledge.md`.
- [ ] T14 (S6) Deploy. Needs the owner's Vercel account and explicit permission to publish.

T4-T13 and T17-T24 moved into the three level files.

## Log

- L1 (original request, verbatim): "I want to create an angular app to learn it depth like depency injection throgh routes, component, how can we have 2 instance sometimes. Routing with share resources. Signal forms, every aspect you think is important in depth"
- L2 (verbatim answer on learning style): "It should be to learn not only me but other people so i can deployed. I want to make it for everyone to learn so it must haves modules => signals, depency injection, routing, providers and all you can think about. I would like to deploy for free in Vercel or something like that I'm saying for the backend.  It should be completely responsive with animations, transitions everything that you except from a web developer. Any more questions?"
- L3: Checked in the installed Angular 22.3 types: Signal Forms, `resource()`, `linkedSignal()` and `@Service()` are public API. Route `resources` is developer preview.
- L4: Vercel's docs list Angular as zero-configuration; Hobby is free with 1M function invocations and 4 active CPU-hours. Whether Hobby permits commercial use is not confirmed.
- L5: Design directions in `design/angular-lab/`: `01-injector-map.html`, `02-workbench.html`, `03-one-step.html`. Every topic link opens the same sample lesson. Checked in Chromium at 390, 820 and 1440 px: no script errors, no horizontal overflow; all four provider combinations show 1, 2, 3 and 3 instances, with and without reduced motion. The instance counts are simulated in the mockups; T4 must prove them against real Angular. Not checked: screen readers, Safari, Firefox, dark mode of the light directions.
- L6 (verbatim choice): "Injector map + opening question (Recommended)".
- L7: T2 checked by the parent on Node 24.22.3: lint clean, 8 unit tests, 2 prerendered routes, 10 Playwright tests at 390 and 1440 px. `inlineCritical` is off because it dropped the saved-theme rules and caused a wrong first paint. The not-found page is built to `404/index.html`; T14 must confirm how Vercel serves it.
- L8: The first lesson moved from T4 to T3, so the lesson engine is proven by one real lesson before the format is repeated.
- L9: T3 checked by the parent: lint clean, 39 unit tests, 3 prerendered routes, 26 Playwright tests; no console errors at 390 and 1440 px in both themes. The four provider combinations give 1, 2, 3 and 3 in the lesson and with real `Route.providers`. Facts found: component providers around `<router-outlet>` answer before the route's; a route injector can be created before the first visit (preloading) and survives leaving; `withAutoCleanupInjectors()` is public since 22.2. No committed test catches hydration mismatches. Not checked: screen readers, Safari, Firefox, real phones.
- L10: Next step: the owner reviews the first lesson. Its format is then repeated for the remaining 32 lessons.
- L11 (owner feedback, verbatim): "is really good but image in desktop goes over everything i would stop it before the code behind it". Fixed: the sticky diagram now sits in a wrapper as tall as the experiment, so it stops before "The code behind it". RED: on desktop its bottom was at 634 px with the code starting at 432 px; GREEN: 28 Playwright tests pass.
- L12 (owner feedback, verbatim): "Use all the space after the code behind it in desktop it has too much empty space on the right". The sections after the experiment keep the narrow left column. Open: widen them on desktop while text stays readable; phones unchanged.
- L13 (owner request, verbatim): "can you tell me the other 32 lessons prepared so i might think another". The full registry list goes to the owner; they may replace any title.
- L15 (owner request, verbatim): "Ok i just want to add another one that is pretty common about eventLoop i know is javascript but still is important in the interviews!".
- L16: Placement decided by the owner: inside Async data, as "The event loop: what runs first?", first lesson of that topic. The home map keeps three groups of three topics. Its demo: predict the order, run real code, watch the loop drain the microtask queue between macrotasks.
- L17 (owner feedback, verbatim): "I feel it can be tricky explain it in only one lesson". The event loop became a three-lesson series: order (what runs first), then await, then long tasks. Titles are the owner's to change.
- L18 (owner feedback, verbatim): "but do not add it in the end adjust where it belongs". The series now sits after "Which response wins the race?", the topic's opening lesson, and before the failures and streams lessons; the plan table shows the same order.
- L14: The owner paused the L12 layout fix ("Do not change nothing only show the list") and wants to review the whole lesson plan first. The fix stays unapplied.
- L19 (owner request, verbatim): "I want to augment the scope. I want to add 3 layers first steps, consolidation and the one we have deep knowlege. Each one as the one we have with his own syllabus. The goal here is to go from begginer to an expert with Angular to build incredible stuff"
- L20 (owner answers, verbatim) to the proposed syllabus: "Yes, but keep the ★ lessons in Deep knowledge"; "Basic HTML, CSS and JavaScript"; "Home shows the levels, each has its page"; "first step by step but finished the one we had almost complete as guide". The ★ lessons were five of the nine additions, which had been proposed for Consolidation.
- L21: The plan is reviewed, so the L14 pause ends. "The one we had almost complete" is read as the lesson "One service, how many instances?", whose only open item is L12.
- L22: T15 and T16 checked by the parent on Node 24.22.3: 40 unit tests, 6 prerendered routes, 46 Playwright tests at 390 and 1440 px; ESLint clean. Seen in screenshots: home, First steps and the guide lesson, light at 1440 px and dark at 390 px. "In depth" reads in two columns on desktop, so "A new parameter is not a new component" moved before "How long each instance lives" to even them out; the lesson list uses the width too. A level page shows topics and their questions, not lesson titles, as the home map did. Not checked: screen readers, Safari, Firefox, real phones.
- L23: Next step: the owner reviews this slice; then T17.
- L24 (owner request, verbatim): "ill add best practices to the consolidation like folder structure, and thinks like that". Added: "Names that explain themselves", "What may import what?", "Old Angular, new Angular" and "Let the tools catch it", next to "Where does this file go?" for folder structure. Splitting components stays in Component design. The titles are the owner's to change.
- L25 (owner answer, verbatim) to "Shall I add all four and put \"Now build it\" in the guide lesson": "yeah add the now build it. and make 3 task so i can launch different agents one for each level". Read as yes to the four lessons too.
- L26: The three levels run at the same time, which replaces the order in S24 between levels. Inside First steps the order stays topic by topic.
- L27: T25 and T26 built by gentle-ai-worker and corrected by the parent: the first version of the task had no way to change a note, so its two steps looked the same; some shared tests still broke when a lesson became written; the section's styles lived in the guide lesson. Checked on Node 24.22.3: ESLint clean, 45 unit tests, 48 Playwright tests. With one extra lesson temporarily written in each level, all of them still pass unchanged. Not checked: screen readers, Safari, Firefox, real phones.
- L28: Next step: the owner launches T27, T28 and T29.
- L29 (owner request, verbatim): "Do the implementation do not deploy anything." Asked how far to go once T25 and T26 were committed, the owner chose "You launch the three level agents" over stopping after each level's first topic. So one session launches T27, T28 and T29, checks each topic and commits it. T14 stays closed: no push, no deploy.
- L30: Round 1 done and merged locally: F1, C1, C2, D1 and D2, that is 13 lessons and the demo API. The owner chose the demo API "Inside the browser": an interceptor answers /api requests. Checked on Node 24.22.3 with the three levels together: ESLint clean, 201 unit tests, 102 Playwright tests; the parent saw every new lesson at 390 and 1440 px, each theme at one width. In Angular 22.3.4 projected content inside `@if`, `@for` or `ng-template` does see `viewProviders`; the lesson says so and a test pins it.
- L31: The layout styles every lesson copied are now `src/app/lesson/lesson.css`; 0 pixels differ in 14 lessons at two widths and two themes. While levels are written at the same time, a level's agent does not change it. Not checked: screen readers, Safari, Firefox, real phones.
- L32: `@angular/forms` added, because Signal Forms (S5, and F8, C3 and D8) live in `@angular/forms/signals`.
- L33: Round 2 done and merged locally: F2, F3, C4, D3 and D4, 20 lessons; 34 lessons are written. Checked on Node 24.22.3 with the three levels together: ESLint clean, 411 unit tests, 204 Playwright tests. C3 waited for `@angular/forms` (L32). Routing demos run a real Router in a second small app inside the page, with addresses in memory; two levels each wrote that helper, so it becomes one shared piece before F7 needs it.
- L34: Round 3 for First steps (F4-F6) and Consolidation (C3, C5) done and merged locally, 16 lessons, with one shared demo router in `src/app/lesson/demo-router/`. Deep knowledge has the most left, so it is written in two worktrees: D5, D8, D6 and D9 in `feat/deep-knowledge`; D7 and D10 in `feat/deep-knowledge-2`.
- L35: Rounds 3 and 4 done and merged locally: D5 and D8, then F7-F9, C6, C7, C9, D6, D7 and D10. 98 of 112 lessons are written; left are C8, D9 and the three final projects. Checked on Node 24.22.3 with everything together: ESLint and Prettier clean, 1,178 unit tests, 508 Playwright tests; every new lesson seen at 390 and 1440 px, each theme at one width. The claims test for `validateHttp()`'s `debounce` now records the requests sent: Angular never delays the first value. Not checked: screen readers, Safari, Firefox, real phones, and the "Now build it" solutions in a freshly generated project.
