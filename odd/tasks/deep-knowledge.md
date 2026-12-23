# Deep knowledge

The task for one agent: write the 46 lessons and the final project of the Deep knowledge level.
Branch: `feat/deep-knowledge`, from `feat/three-levels` · Worktree: `../angular-lab-deep-knowledge` · Test port: 4603

## Start

1. Create the worktree next to the main checkout, if it is not there, and work only inside it:

   ```sh
   git worktree add ../angular-lab-deep-knowledge -b feat/deep-knowledge feat/three-levels
   cd ../angular-lab-deep-knowledge && npm ci
   ```

2. Read `AGENTS.md`, `odd/tasks/angular-lab.md` up to its Log, "Adding a lesson" in `README.md`, and
   the guide lesson in `src/app/lessons/how-many-instances/`.
3. Titles and order are in `src/app/curriculum/deep-knowledge.ts`. Continue at the first unchecked task.

## Specs

The visitor ships Angular apps and wants to know why it behaves as it does. One of the 47 lessons, the guide, is written.

- Each lesson follows the guide: a question the visitor predicts, real Angular that answers it, why,
  the code behind it, "In depth", and "Now build it" with a solution proven by a test (S26).
- One question per lesson. Each claim about Angular is checked against the installed source or a test.
- "depency injection throgh routes, component, how can we have 2 instance sometimes" (S3); "Routing
  with share resources." (S4); "Signal forms, every aspect you think is important in depth" (S5).
- Show the mechanism, not only the rule: what Angular does, in which order, and when it surprises.
- Say when an API is experimental or in developer preview.
- D1 comes first because the other two levels need it. It gives data, delays and errors on purpose
  (S9), works on the static build and in tests, and fits a free Vercel deploy (S6). Propose its design
  to the owner before building it. When it is done, ask the owner to merge it into
  `feat/three-levels`, so the other two branches can take it.

## Working next to the other two levels

- Yours: `src/app/curriculum/deep-knowledge.ts`, `src/app/lessons/<your lessons>/`, `e2e/deep-knowledge/`, this file.
- Shared: `src/app/lesson/`. Add a new piece in its own file when a lesson needs one. Change an
  existing piece only when you must, in its own commit, and keep the guide lesson's tests passing.
- Do not edit the other levels, `odd/tasks/angular-lab.md`, or a title without the owner's yes.
- Run browser tests with `E2E_PORT=4603 npm run e2e`, so the three agents never test each other's build.

## Delivery

- One commit per lesson: `feat: add the <title> lesson`, with its tests. All checks in `AGENTS.md` pass.
- Look at each lesson at 390 and 1440 px, light and dark, before you check it off.
- Work topic by topic and report at the end of each one. The session that launched the agents checks
  each topic and commits it; the owner chose not to stop after the first topic.
- Do not push, open a pull request, or merge. Those are the owner's decisions.

## Tasks

- [x] D1 Demo API, shared by the three levels. Its own commit and review.
- [x] D2 Providers: the 4 lessons after the guide.
- [x] D3 Dependency injection (3).
- [x] D4 Routing (5), including stores shared through a parent route.
- [ ] D5 Signals (5).
- [ ] D6 Components (8).
- [ ] D7 Async data (7), including the three event loop lessons.
- [ ] D8 Signal Forms (5).
- [ ] D9 Performance (7): measure first.
- [ ] D10 Testing (2).
- [ ] D11 Final project: one app that needs all nine topics. Propose its scope to the owner first.

## Log

- L1: Created from T29 in `odd/tasks/angular-lab.md`.
