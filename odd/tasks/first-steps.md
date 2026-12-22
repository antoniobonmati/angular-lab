# First steps

The task for one agent: write the 30 lessons and the final project of the First steps level.
Branch: `feat/first-steps`, from `feat/three-levels` · Worktree: `../angular-lab-first-steps` · Test port: 4601

## Start

1. Create the worktree next to the main checkout, if it is not there, and work only inside it:

   ```sh
   git worktree add ../angular-lab-first-steps -b feat/first-steps feat/three-levels
   cd ../angular-lab-first-steps && npm ci
   ```

2. Read `AGENTS.md`, `odd/tasks/angular-lab.md` up to its Log, "Adding a lesson" in `README.md`, and
   the guide lesson in `src/app/lessons/how-many-instances/`.
3. Titles and order are in `src/app/curriculum/first-steps.ts`. Continue at the first unchecked task.

## Specs

The visitor knows basic HTML, CSS and JavaScript (S22) and nothing about Angular or TypeScript.

- Each lesson follows the guide: a question the visitor predicts, real Angular that answers it, why,
  the code behind it, "In depth", and "Now build it" with a solution proven by a test (S26).
- One question per lesson. Each claim about Angular is checked against the installed source or a test.
- Use a new word only after showing what it means. A lesson uses only what earlier lessons taught.
- Teach today's Angular from the start: signals, `input()`, `output()`, `@if`, `@for`, `@Service()`,
  Signal Forms. Old syntax belongs to Consolidation.
- Leave injectors, provider levels and change detection to Deep knowledge; link nothing unwritten.
- "Create and run your first app" cannot run the command line in the browser: the visitor predicts
  what a new project shows and which file to change. Its commands are run for real before it is done.

## Working next to the other two levels

- Yours: `src/app/curriculum/first-steps.ts`, `src/app/lessons/<your lessons>/`, `e2e/first-steps/`, this file.
- Shared: `src/app/lesson/`. Add a new piece in its own file when a lesson needs one. Change an
  existing piece only when you must, in its own commit, and keep the guide lesson's tests passing.
- Do not edit the other levels, `odd/tasks/angular-lab.md`, or a title without the owner's yes.
- Run browser tests with `E2E_PORT=4601 npm run e2e`, so the three agents never test each other's build.

## Delivery

- One commit per lesson: `feat: add the <title> lesson`, with its tests. All checks in `AGENTS.md` pass.
- Look at each lesson at 390 and 1440 px, light and dark, before you check it off.
- Work topic by topic and report at the end of each one. The session that launched the agents checks
  each topic and commits it; the owner chose not to stop after the first topic.
- Do not push, open a pull request, or merge. Those are the owner's decisions.

## Tasks

- [x] F1 Your first component (4 lessons): from an empty folder to a page made of components.
- [ ] F2 Templates (5): values, properties, events, conditions and lists.
- [ ] F3 TypeScript you need (3): only the types a component needs.
- [ ] F4 First signals (3): why the screen follows a signal and not a plain field or a changed array.
- [ ] F5 Components that talk (3): data down, events up.
- [ ] F6 Your first service (2): one place for shared data; no word about several instances yet.
- [ ] F7 Your first pages (4): routes, links, a parameter, a page for wrong addresses.
- [ ] F8 Your first form (3): a Signal Form with one rule and a submit.
- [ ] F9 Your first data (3): loading, empty and failed. Uses the demo API built by Deep knowledge (D1).
- [ ] F10 Final project: a reading list that needs all nine topics. Propose its scope to the owner first.

## Log

- L1: Created from T27 in `odd/tasks/angular-lab.md`.
