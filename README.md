# Angular Lab

A free, public website that teaches Angular 22 from beginner to expert: you guess what Angular will
do, then see the answer.

There are three levels, each with its own final project:

| Level          | For somebody who                       | Topics | Lessons |
| -------------- | -------------------------------------- | ------ | ------- |
| First steps    | knows basic HTML, CSS and JavaScript   | 9      | 30      |
| Consolidation  | can build a page and wants a whole app | 9      | 35      |
| Deep knowledge | ships apps and wants to know why       | 12     | 59      |

Lessons become available as they are written: a lesson with `load` in the curriculum is
prerendered and linked; every other lesson says "Coming soon" and is never a link. A lesson counts
as done after its first run; that is remembered in the browser's `localStorage`, and lessons still
work without it. Once a lesson is done, the home page says how many are and links the next one, each
level with a done lesson shows a bar, and a topic opens at its first lesson not done. Somebody new
sees none of that.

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
    syllabus-progress.ts how many are done and which lesson comes next
    theme.ts             device theme, until the visitor chooses
    demo-api/            answers requests under /api/ in the browser
    home/                opening question, the visitor's progress and the three levels
    level/               level page and its topic tree
    lesson/              lesson page and the pieces lessons are built from
      lesson-page        link to the level, heading, lesson or project body; lessons of the topic
      lesson.css         the look every lesson shares, listed in its styleUrls
      experiment         predict, run, answer
      injector-tree      lines between boxes, and traced lookups
      code-sample        code with one piece marked
      build-it           "Now build it": the task, and the solution in a <details>
      demo-router/       a real Router in a second small app inside the page
      project/           the pieces a final project is built from
        project-app      "The finished app": the running app, across the page
        project-needs    "What it must do"
        project-step     a numbered step, "You are done when…" and a hidden solution
        project-ideas    "Ideas to go further"
    lessons/             one folder for each written lesson and final project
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

## The demo event server

The demo API answers once per request, so lessons about live data use `DemoEventServer`
(`src/app/demo-api/demo-event-source.ts`). `connect()` returns what `new EventSource(url)` would: the
same members and events, the same wire format, a new connection after a drop with the last event's
id. A browser test compares it with the real `EventSource`.

```ts
const server = new DemoEventServer(({ lastEventId, send }) => send('data: hello\n\n'));
const source = server.connect('/api/orders'); // an EventSource; it opens a moment later, as a real one
// once it is open:
server.send('id: 1\nevent: order-paid\ndata: {"order":1}\n\n'); // to every connection
server.drop(); // the page connects again after a second, or after the `retry:` it was sent
server.close(); // when the lesson goes away
```

`requests()` and `open()` are signals: how many requests arrived, how many connections are open.
Create a server when a demo runs, never while prerendering.

## Adding a lesson

1. Write its component in `src/app/lessons/<lesson-slug>/`. It gets a required `slug` input and
   calls `Progress.complete(slug())` on its first run.
2. The lesson page is a two-column grid, so the component has no box of its own (step 3). Inside
   `<app-experiment>`, mark what goes above the question with `setup` and what the visitor watches
   with `stage`; the rest is the answer. Anything after it spans both columns, as `code`
   and `depth` do (step 3). End the
   lesson with `<app-build-it>`: a `task` for the visitor's own project, a `done-when` they can see
   with their own eyes, and a hidden `solution`.
3. List the shared sheet first in `styleUrls`, then the lesson's own file if it needs one:

   ```ts
   styleUrls: ['../../lesson/lesson.css', './my-lesson.css'],
   ```

   It already gives the component `:host { display: contents }`. Use its class names:

   | Class           | For                                                              |
   | --------------- | ---------------------------------------------------------------- |
   | `intro`         | a paragraph above the question                                   |
   | `switch`        | the label of the lesson's switch; add `blue` for a blue checkbox |
   | `plan`          | the list of what the demo will do, before the run                |
   | `note`          | small print under the demo; add `centered` to centre it          |
   | `answer`        | the box with the verdict; add `rise` to animate it in            |
   | `code`, `depth` | the full-width sections below the experiment                     |
   | `pair`, `grid`  | code side by side: a problem and its fix, or several pieces      |
   | `columns`       | the two columns of text in "In depth"                            |

   The columns of `grid` are at least 350px wide; a lesson whose code is longer sets `--column` on
   it. A long "In depth" may be its own `app-in-depth` component, which lists the sheet too and has
   an `h2` followed by the `columns`.

   A demo that needs routing runs it in `demo-router/`, which keeps the addresses in memory, so
   the visitor's address bar and history never change. For routes only, use
   `<app-demo-router [routes]>`: it shows the demo's address and a Back button. For a root
   component, providers or first address of its own, create `new DemoApp()` in a field of the
   lesson, call `start()` on Run and `stop()` when the switch changes; its root may list
   `demo-shell.css` for the look of its menu.

4. Add `load` to the lesson's entry in the level's file, `src/app/curriculum/<level-slug>.ts`:

   ```ts
   load: () => import('../lessons/my-lesson/my-lesson').then((m) => m.MyLesson),
   ```

   That is what makes it available: its page is prerendered, and the level page and the lesson list
   link to it. Without `load` it says "Coming soon".

5. Keep the solution in real files, and test that it does what `done-when` says and that the lesson
   shows the same code. `how-many-instances/build-it.spec.ts` is the example.

## Adding a final project

A level's final project is a page at `/learn/<project-topic>/<project-slug>`. It is not a lesson: it
is in no count and never calls `Progress`.

1. Write its component in `src/app/lessons/<project-slug>/`, from the pieces in
   `src/app/lesson/project/`, in this order. It takes no inputs and lists no shared sheet.

   ```html
   <app-project-app>
     <app-reading-list />
   </app-project-app>

   <app-project-needs>
     <ul>
       <li>A list of books, with loading, empty and failed states</li>
     </ul>
   </app-project-needs>

   <app-project-step heading="Show the books">
     <p task>…what to build…</p>
     <ng-container done-when>…what they see with their own eyes…</ng-container>
     <app-code-sample solution [code]="showTheBooks" />
   </app-project-step>

   <app-project-ideas>
     <ul>
       <li>Sort the books by title</li>
     </ul>
   </app-project-ideas>
   ```

   Six to nine steps, one or more for each topic of the level; they number themselves. The finished
   app's headings start at `h3`. If it has pages of its own, run it in `demo-router/`, so the
   visitor's address never changes.

2. Add its one entry, with `load`, to `finalProject.lessons` in the level's file. That prerenders
   the page and turns the level's Final project card into a link.
3. Keep each solution in real files, prove that it works in a new Angular project without a server,
   and test that the page shows the same code.

## Licence

[MIT](LICENSE): use, change and share it, and keep the copyright notice.
