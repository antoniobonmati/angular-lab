# Angular Lab

The spec is `odd/tasks/angular-lab.md`. Read it up to `## Log` before changing anything.

## Environment

Node 24.22.3 (`.nvmrc`). No environment variables, secrets, analytics or external requests, and no
UI, animation or state library.

## Angular practices

Visitors read this code to learn Angular, so keep it idiomatic.

- Follow `node_modules/@angular/core/resources/best-practices.md` of the installed version.
- Signals, `computed()` and `input()`; native control flow; `host` bindings; `@Service()`.
- Do not set `standalone` or `changeDetection`; the defaults are what we want.
- Levels, topics and lessons come only from `src/app/curriculum.ts`, which keeps one file per
  level in `src/app/curriculum/`. Topic and lesson slugs are unique across levels. A lesson is
  available when its entry has `load`; an unavailable lesson is never a link.
- A lesson lives in `src/app/lessons/<slug>/` and is built from the pieces in `src/app/lesson/`.
  "Adding a lesson" and "Structure" in `README.md` say how.
- What a lesson claims about Angular is checked against the installed source or a test.
- Colours come from the tokens in `src/styles.css` and must work in both themes.
- Keep `inlineCritical` off in `angular.json`: inlined CSS drops the saved-theme rules.

## Checks

Test behaviour first, then run:

```sh
npm run lint
npm test
npm run build
npm run e2e
```
