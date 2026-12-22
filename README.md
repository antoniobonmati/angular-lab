# Angular Lab

A free, public website that teaches Angular 22 in depth: you guess what Angular will do, then see
the answer.

The site currently has a home page with an opening question and the map of topics, a light and a
dark theme, and a not-found page. No lesson is written yet, so every topic says "Coming soon".

## Setup

Needs Node 24.22.3 (see `.nvmrc`).

```sh
nvm use
npm ci
npx playwright install chromium
```

## Commands

| Command         | What it does                                                       |
| --------------- | ------------------------------------------------------------------ |
| `npm start`     | Development server on http://localhost:4200                        |
| `npm run build` | Prerendered static site in `dist/angular-lab/browser`              |
| `npm run lint`  | ESLint and a Prettier format check                                 |
| `npm test`      | Unit tests, once (Vitest through `ng test`)                        |
| `npm run e2e`   | Builds, then runs Playwright against the static output (port 4600) |

## Hosting

The build is static files. `index.html` is the home page and `404/index.html` is the not-found page:
the host must serve the latter, with status 404, for any URL that has no file.

## Structure

```
src/
  index.html             applies a saved theme before first paint
  styles.css             design tokens and global styles
  app/
    app.ts, app.html     shell: skip link, header, main; focus after navigation
    app.routes.ts        "/" and the not-found page
    curriculum.ts        the only list of topics and lessons
    theme.ts             device theme, until the visitor chooses
    home/                opening question and topic tree
    not-found-page.ts
e2e/                     browser tests and the static server they run against
design/                  design mockups
odd/tasks/angular-lab.md the specification
```
