# Angular Lab

Public, free website that teaches Angular 22 in depth: predict, run, watch, understand.
Branch: `feat/foundation` (from `feat/design`) · Delivery: one reviewed slice at a time, `ask-on-risk` · Test runner: Vitest through `ng test`, Playwright for browser journeys.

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

## Tasks

- [x] T1 (S7, S12) Three design directions, each with home and lesson. Route: parent inline. Commit: `docs: add three design directions`.
- [ ] T2 (S1, S7, S10, S13-S15) Angular workspace, prerendering, design tokens, shell, theme, home page with the opening question and the topic map, view transitions, tests. Route: gentle-ai-worker.
- [ ] T3 (S9, S11) Lesson engine: lesson registry, predict/run/explain, code viewer, saved progress.
- [ ] T4 (S2, S3) Providers module, starting with "One service, how many instances?".
- [ ] T5 (S2, S3) Dependency injection module.
- [ ] T6 (S2, S4) Routing module, including stores shared through a parent route.
- [ ] T7 (S2) Signals module.
- [ ] T8 (S2) Components module.
- [ ] T9 (S2, S6, S9) Demo API and async data module.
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
