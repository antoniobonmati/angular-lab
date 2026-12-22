# Angular Lab

A free, public website that teaches Angular 22 from beginner to expert: you guess what Angular will
do, then see the answer.

There are three levels, each with nine topics and its own final project:

| Level          | For somebody who                       | Lessons |
| -------------- | -------------------------------------- | ------- |
| First steps    | knows basic HTML, CSS and JavaScript   | 30      |
| Consolidation  | can build a page and wants a whole app | 35      |
| Deep knowledge | ships apps and wants to know why       | 47      |

Lessons become available as they are written: a lesson with `load` in the curriculum is
prerendered and linked; every other lesson says "Coming soon" and is never a link. A lesson counts
as done after its first run; that is remembered in the browser's `localStorage`, and lessons still
work without it.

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

To run browser tests in two checkouts at once, give one another port: `E2E_PORT=4601 npm run e2e`.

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
    curriculum/          one file per level: first-steps, consolidation, deep-knowledge
    progress.ts          done lessons, saved in this browser
    theme.ts             device theme, until the visitor chooses
    demo-api/            answers requests under /api/ in the browser
    home/                opening question and the three levels
    level/               level page and its topic tree
    lesson/              lesson page and the pieces lessons are built from
      lesson-page        link to the level, heading, lesson body, lessons of the topic
      experiment         predict, run, answer
      injector-tree      lines between boxes, and traced lookups
      code-sample        code with one piece marked
      build-it           "Now build it": the task, and the solution in a <details>
    lessons/             one folder for each written lesson
    not-found-page.ts
e2e/                     browser tests and the static server they run against; a level's
                         lessons are tested in e2e/<level-slug>/
design/                  design mockups
odd/tasks/angular-lab.md the specification
```

## The demo API

There is no backend. An interceptor (`src/app/demo-api/`) answers every request whose address starts
with `/api/`; every other request goes out as usual. It works with `HttpClient` and `httpResource`,
in the browser and in tests. The data lives in memory, so each visitor has their own and it starts
again on reload. These requests do not show in the browser's Network tab.

| Request                 | Answer                                                           |
| ----------------------- | ---------------------------------------------------------------- |
| `GET /api/books`        | every `Book`: `{ id, title, author, read }`                      |
| `GET /api/books?q=text` | the books whose title or author contains the text, whatever case |
| `GET /api/books/1`      | one book                                                         |
| `POST /api/books`       | adds `{ title, author, read }`, answers 201 with the new book    |
| `PUT /api/books/1`      | replaces that book's title, author and read, answers with it     |
| `DELETE /api/books/1`   | deletes it, answers 204                                          |

An unknown id or address answers 404. A blank or missing `title` or `author`, or a `read` that is
not a boolean, answers 400 and changes nothing.

A lesson asks for trouble in the address of one request, where the visitor can read it:

```ts
httpResource<Book[]>(() => '/api/books?delay=800'); // answers after 800 ms
http.post('/api/books?error=500', book); // fails with 500, adds nothing
```

Both work together, and `params` works as well as the address. Unsubscribing before the answer
(which `httpResource` does when its request changes) cancels the request: it never changes the data.
While prerendering there is no delay, so the build never waits.

## Adding a lesson

1. Write its component in `src/app/lessons/<lesson-slug>/`. It gets a required `slug` input and
   calls `Progress.complete(slug())` on its first run.
2. The lesson page is a two-column grid, so give the component `:host { display: contents }`. Inside
   `<app-experiment>`, mark what goes above the question with `setup` and what the visitor watches
   with `stage`; the rest is the answer. Anything after it takes `grid-column: 1 / -1`. End the
   lesson with `<app-build-it>`: a `task` for the visitor's own project, a `done-when` they can see
   with their own eyes, and a hidden `solution`.
3. Add `load` to the lesson's entry in the level's file, `src/app/curriculum/<level-slug>.ts`:

   ```ts
   load: () => import('../lessons/my-lesson/my-lesson').then((m) => m.MyLesson),
   ```

   That is what makes it available: its page is prerendered, and the level page and the lesson list
   link to it. Without `load` it says "Coming soon".

4. Keep the solution in real files, and test that it does what `done-when` says and that the lesson
   shows the same code. `how-many-instances/build-it.spec.ts` is the example.
