# Angular Lab

Public, free website that teaches Angular 22 in depth: predict, run, watch, understand.
Branches: `feat/design` → `feat/foundation` → `feat/first-lesson` (one slice each) · Delivery: one reviewed slice at a time, `ask-on-risk` · Test runner: Vitest through `ng test`, Playwright for browser journeys.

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

## Tasks

- [x] T1 (S7, S12) Three design directions, each with home and lesson. Route: parent inline. Commit: `docs: add three design directions`.
- [x] T2 (S1, S7, S10, S13-S15) Angular workspace, prerendering, design tokens, shell, theme, home page with the opening question and the topic map, view transitions, tests. Route: gentle-ai-worker. Commit: `feat: add the site foundation with home page, themes and tests`.
- [x] T3 (S9, S11, S15-S19) Lesson page, predict/run/explain, injector tree, code viewer, saved progress, and the first Providers lesson on top of them. Route: gentle-ai-worker. Commit: `feat: add the lesson page and the first providers lesson`.
- [ ] T4 (S2, S3) The remaining four Providers lessons. Waits for the owner to approve the lesson format from T3.
- [ ] T5 (S2, S3) Dependency injection module.
- [ ] T6 (S2, S4) Routing module, including stores shared through a parent route.
- [ ] T7 (S2) Signals module.
- [ ] T8 (S2) Components module.
- [ ] T9 (S2, S6, S9) Demo API and async data module, including the event loop series: "The event loop: what runs first?", "What does await really do?", "Why does one slow task freeze the page?".
- [ ] T10 (S5) Signal Forms module.
- [ ] T11 (S2) Performance and rendering module.
- [ ] T12 (S2) Testing module.
- [ ] T13 (S8) Capstone.
- [ ] T14 (S6) Deploy. Needs the owner's Vercel account and explicit permission to publish.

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
