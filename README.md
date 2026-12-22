# Angular Lab

A free, public website that teaches Angular 22 from beginner to expert: you guess what Angular will
do, then see the answer.

There are three levels, each with nine topics and its own final project:

| Level          | For somebody who                       | Lessons |
| -------------- | -------------------------------------- | ------- |
| First steps    | knows basic HTML, CSS and JavaScript   | 29      |
| Consolidation  | can build a page and wants a whole app | 30      |
| Deep knowledge | ships apps and wants to know why       | 45      |

One lesson is written so far, "One service, how many instances?" in Deep knowledge, Providers. It is
the guide for the others. Every other topic says "Coming soon". A lesson counts as done after its
first run; that is remembered in the browser's `localStorage`, and lessons still work without it.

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

The build is static files. `index.html` is the home page. Each level has its own
`learn/<level>/index.html`, and each written lesson its own `learn/<topic>/<lesson>/index.html`.
`404/index.html` is the not-found page: the host must serve it, with status 404, for any URL that
has no file.

## Structure

```
src/
  index.html             applies a saved theme before first paint
  styles.css             design tokens and global styles
  app/
    app.ts, app.html     shell: skip link, header, main; focus after navigation
    app.routes.ts        "/", "/learn/:level", "/learn/:topic/:lesson", not found
    curriculum.ts        the only list of levels, topics and lessons
    progress.ts          done lessons, saved in this browser
    theme.ts             device theme, until the visitor chooses
    home/                opening question and the three levels
    level/               level page and its topic tree
    lesson/              lesson page and the pieces lessons are built from
      lesson-page        link to the level, heading, lesson body, lessons of the topic
      experiment         predict, run, answer
      injector-tree      lines between boxes, and traced lookups
      code-sample        code with one piece marked
    lessons/             one folder for each written lesson
    not-found-page.ts
e2e/                     browser tests and the static server they run against
design/                  design mockups
odd/tasks/angular-lab.md the specification
```

## Adding a lesson

1. Write its component in `src/app/lessons/<lesson-slug>/`. It gets a required `slug` input and
   calls `Progress.complete(slug())` on its first run.
2. The lesson page is a two-column grid, so give the component `:host { display: contents }`. Inside
   `<app-experiment>`, mark what goes above the question with `setup` and what the visitor watches
   with `stage`; the rest is the answer. Anything after it takes `grid-column: 1 / -1`.
3. Add `load` to the lesson's entry in `curriculum.ts`:

   ```ts
   load: () => import('./lessons/my-lesson/my-lesson').then((m) => m.MyLesson),
   ```

   That is what makes it available: its page is prerendered, and the level page and the lesson list
   link to it. Without `load` it says "Coming soon".

4. Update the list of written lessons in `curriculum.spec.ts`.
