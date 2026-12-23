# Consolidation

The task for one agent: write the 35 lessons and the final project of the Consolidation level.
Branch: `feat/consolidation`, from `feat/three-levels` · Worktree: `../angular-lab-consolidation` · Test port: 4602

## Start

1. Create the worktree next to the main checkout, if it is not there, and work only inside it:

   ```sh
   git worktree add ../angular-lab-consolidation -b feat/consolidation feat/three-levels
   cd ../angular-lab-consolidation && npm ci
   ```

2. Read `AGENTS.md`, `odd/tasks/angular-lab.md` up to its Log, "Adding a lesson" in `README.md`, and
   the guide lesson in `src/app/lessons/how-many-instances/`.
3. Titles and order are in `src/app/curriculum/consolidation.ts`. Continue at the first unchecked task.

## Specs

The visitor finished First steps, or can already build a page, a form and a list from a server.

- Each lesson follows the guide: a question the visitor predicts, real Angular that answers it, why,
  the code behind it, "In depth", and "Now build it" with a solution proven by a test (S26).
- One question per lesson. Each claim about Angular is checked against the installed source or a test.
- Each lesson solves a problem that appears when an app grows. Show the problem first, then the fix.
- Compare choices honestly: say when the simpler one is enough.
- "ill add best practices to the consolidation like folder structure, and thinks like that" (S25).
  Check the advice against `node_modules/@angular/core/resources/best-practices.md`.
- "Sign in and stay signed in" uses a made-up account. No real accounts, no personal data (S9). Say
  plainly what a browser app cannot protect and the server must.
- "Animate between pages", injector levels and hydration belong to Deep knowledge; do not repeat them.

## Working next to the other two levels

- Yours: `src/app/curriculum/consolidation.ts`, `src/app/lessons/<your lessons>/`, `e2e/consolidation/`, this file.
- Shared: `src/app/lesson/`. Add a new piece in its own file when a lesson needs one. Change an
  existing piece only when you must, in its own commit, and keep the guide lesson's tests passing.
- Do not edit the other levels, `odd/tasks/angular-lab.md`, or a title without the owner's yes.
- Run browser tests with `E2E_PORT=4602 npm run e2e`, so the three agents never test each other's build.

## Delivery

- One commit per lesson: `feat: add the <title> lesson`, with its tests. All checks in `AGENTS.md` pass.
- Look at each lesson at 390 and 1440 px, light and dark, before you check it off.
- Work topic by topic and report at the end of each one. The session that launched the agents checks
  each topic and commits it; the owner chose not to stop after the first topic.
- Do not push, open a pull request, or merge. Those are the owner's decisions.

## Tasks

- [x] C1 Component design (2 lessons): when to split, and how to style from outside.
- [x] C2 State (3): who may change it, what is derived, changing one item.
- [x] C3 Forms people finish (4): when errors show, shared rules, after Submit, several steps.
- [x] C4 Navigation (4): the URL as state, nested layouts, loading first, unsaved changes.
- [x] C5 RxJS you need (4): streams, common operators, the four ways to flatten, ending a subscription.
- [x] C6 Interfaces for everyone (3): keyboard, every screen size, enter and leave animations.
- [x] C7 First tests (4): a component, a service, a fake server, one journey.
- [ ] C8 Best practices (7): folders, names, imports between features, old and new Angular, tools, errors, deploy.
- [x] C9 Working with a server (4). Written after the rest because it uses the demo API built by Deep knowledge (D1).
- [ ] C10 Final project: a team task board that needs all nine topics. Propose its scope to the owner first.

## Log

- L1: Created from T28 in `odd/tasks/angular-lab.md`.
