/// <reference types="node" />
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import {
  HttpErrorResponse,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { ApplicationConfig, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Route, Router, withComponentInputBinding } from '@angular/router';
import { ConferencePlanner } from './conference-planner';
import { App as App1 } from './solution/step-1/app';
import { appConfig as config1 } from './solution/step-1/app.config';
import { App as App2 } from './solution/step-2/app';
import { appConfig as config2 } from './solution/step-2/app.config';
import { App as App3 } from './solution/step-3/app';
import { appConfig as config3 } from './solution/step-3/app.config';
import { routes as routes3 } from './solution/step-3/app.routes';
import { App as App4 } from './solution/step-4/app';
import { appConfig as config4 } from './solution/step-4/app.config';
import { routes as routes4 } from './solution/step-4/app.routes';
import { App as App5 } from './solution/step-5/app';
import { appConfig as config5 } from './solution/step-5/app.config';
import { App as App6 } from './solution/step-6/app';
import { appConfig as config6 } from './solution/step-6/app.config';
import { App as App7 } from './solution/step-7/app';
import { appConfig as config7 } from './solution/step-7/app.config';
import { App as App8 } from './solution/step-8/app';
import { appConfig as config8 } from './solution/step-8/app.config';
import { App as App9 } from './solution/step-9/app';
import { appConfig as config9 } from './solution/step-9/app.config';
import { routes as routes9 } from './solution/step-9/app.routes';
import { PlannerStore as PlannerStore9 } from './solution/step-9/planner-store';
import { practiceServer as practiceServer9 } from './solution/step-9/practice-server';
import { throwError } from 'rxjs';
import { closeDialog, DAY_ONE, DAY_TWO, fakeModalDialogs, planner, text } from './testing';

const solutions = 'src/app/lessons/conference-planner/solution';
const read = (step: number, file: string) =>
  readFileSync(`${solutions}/step-${step}/${file}`, 'utf8').trim();
/** The files of the visitor's project as they are after a step. */
const files = (step: number) => (step ? readdirSync(`${solutions}/step-${step}`).sort() : []);

/** A line that stands for lines that are left out. */
const LEFT_OUT = /^[ \t]*(?:\/\/ …|<!-- … -->)[ \t]*$/m;

/** A step's solution, running as its own app.config.ts sets it up. */
async function run(app: Type<unknown>, config: ApplicationConfig, routed = true) {
  TestBed.configureTestingModule({ providers: config.providers });
  const fixture = TestBed.createComponent(app);
  const host: HTMLElement = fixture.nativeElement;
  document.body.append(host);
  if (routed) TestBed.inject(Router).initialNavigation();
  // With fake timers, waitFor moves the clock itself: no test waits for a real server.
  const until = (check: () => void) => vi.waitFor(check, { timeout: 5000, interval: 20 });
  const view = planner(() => host);
  const press = async (name: string) => {
    await until(() => expect(view.control(name), name).toBeDefined());
    view.control(name)!.click();
  };
  return {
    ...view,
    host,
    until,
    press,
    shows: (titles: string[]) => until(() => expect(view.titles()).toEqual(titles)),
    says: (selector: string, words: string) =>
      until(() => expect(view.all(selector)[0]).toBe(words)),
    url: () => TestBed.inject(Router).url,
  };
}

type App = Awaited<ReturnType<typeof run>>;

const [signals, forms] = DAY_ONE;

/** Day 2 fails the first time, and loads when asked again. */
async function loadsDayTwo(app: App) {
  await app.press('Day 2');
  await app.says('app-day-page [role="status"]', 'Could not load the talks.');
  await app.press('Load again');
  await app.shows(DAY_TWO);
}

async function edits(app: App, title: string) {
  await app.press('I am an organiser');
  await app.press('Organiser area');
  await app.press(`Edit: ${title}`);
  await app.until(() => expect(app.find<HTMLInputElement>('#title')?.value).toBe(title));
}

describe('Conference planner: the solutions', () => {
  let restore: () => void;
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'count').mockImplementation(() => undefined);
    restore = fakeModalDialogs();
  });
  afterEach(() => {
    restore();
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it('shows for each step the files that are new or changed in it, as they are tested', () => {
    vi.useRealTimers();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ConferencePlanner);
    fixture.detectChanges();
    const steps = [...fixture.nativeElement.querySelectorAll('app-project-step')] as Element[];
    expect(steps).toHaveLength(9);

    steps.forEach((element, index) => {
      const step = index + 1;
      const shown = [...element.querySelectorAll('h3')].map((heading) => ({
        path: text(heading)!,
        code: heading.parentElement!.querySelector('code')!.textContent!.trim(),
        part: !!heading.parentElement!.querySelector('p'),
      }));
      const written = files(step).filter(
        (file) =>
          !existsSync(`${solutions}/step-${step - 1}/${file}`) ||
          read(step - 1, file) !== read(step, file),
      );

      expect(shown.map((file) => file.path).sort(), `step ${step}`).toEqual(
        written.map((file) => `src/app/${file}`).sort(),
      );
      for (const { path, code, part } of shown) {
        const file = read(step, path.replace('src/app/', ''));
        if (!part) {
          expect(code, `step ${step}, ${path}`).toBe(file);
          continue;
        }
        // Each piece is in the file, in this order.
        let from = 0;
        for (const piece of code.split(LEFT_OUT)) {
          const lines = piece.replace(/^\n+|\s+$/g, '');
          if (!lines) continue;
          const at = file.indexOf(lines, from);
          expect(at, `step ${step}, ${path}:\n${lines}`).toBeGreaterThanOrEqual(0);
          from = at + lines.length;
        }
      }
      // Each step builds on the one before: no file goes away.
      expect(files(step), `step ${step}`).toEqual(expect.arrayContaining(files(step - 1)));
    });
  });

  it('1: says it is loading, lists the talks of a day, and can try a failed day again', async () => {
    const app = await run(App1, config1, false);
    await app.says('app-day-page [role="status"]', 'Loading…');
    await app.until(() => expect(app.all('li h5')).toEqual(DAY_ONE));
    expect(app.all('li p')[0]).toBe('09:00 to 09:45');

    await app.press('Day 2');
    await app.says('app-day-page [role="status"]', 'Could not load the talks.');
    await app.press('Load again');
    await app.until(() => expect(app.all('li h5')).toEqual(DAY_TWO));
  });

  it('2: keeps the plan while the day changes, and counts it', async () => {
    const app = await run(App2, config2, false);
    await app.shows(DAY_ONE);
    expect(app.all('app-talk p')[2]).toBe('Jonas Berg, Lea Sato');
    expect(app.count()).toBe('In your plan: 0');

    await app.press(`In my plan: ${signals}`);
    await app.press(`In my plan: ${forms}`);
    await loadsDayTwo(app);
    await app.press('Day 1');
    await app.shows(DAY_ONE);

    expect(app.count()).toBe('In your plan: 2');
    expect((app.control(`In my plan: ${forms}`) as HTMLInputElement).checked).toBe(true);
  });

  it('3: gives each day and the plan an address, and shares one store between them', async () => {
    const app = await run(App3, config3);
    await app.shows(DAY_ONE);
    expect(app.url()).toBe('/days/1');
    await app.press('My plan');
    await app.says('app-plan-page [role="status"]', 'Your plan is empty.');

    await app.press('Day 1');
    await app.press(`In my plan: ${forms}`);
    await app.press('My plan');

    await app.shows([forms]);
    expect(app.url()).toBe('/plan');
    expect(app.all('app-talk p')).toContain('Day 1 at 10:00');
    await loadsDayTwo(app);
  });

  it('3, 4: downloads each page only when it is needed', () => {
    const pages = (routes: Route[]): Route[] =>
      routes.flatMap((route) => [route, ...pages(route.children ?? [])]);

    for (const route of [...pages(routes3), ...pages(routes4)]) {
      expect(route.component, route.path).toBeUndefined();
    }
  });

  it('4: sends a visitor away from the organiser area, and lets an organiser in', async () => {
    const app = await run(App4, config4);
    await app.shows(DAY_ONE);
    await app.press(`In my plan: ${signals}`);

    await app.press('Organiser area');
    await app.until(() => expect(app.url()).toBe('/organisers-only'));
    await app.until(() => expect(app.all('h4')).toEqual(['Organisers only']));
    await app.press('I am an organiser');
    await app.press('Organiser area');

    await app.shows([...DAY_ONE, ...DAY_TWO]);
    await app.press('My plan');
    await app.shows([signals]);
  });

  it('5: saves a talk with two speakers, and needs at least one, each with a name', async () => {
    const app = await run(App5, config5);
    await app.shows(DAY_ONE);
    await edits(app, signals);

    await app.press('Remove speaker 1');
    await app.until(() => expect(text(app.host)).toContain('Add at least one speaker.'));
    await app.press('Add a speaker');
    await app.until(() => expect(app.find('#speaker-0')).not.toBeNull());
    await app.press('Save');
    await app.until(() => expect(text(app.host)).toContain('Name every speaker.'));
    app.type('#speaker-0', 'Mira Okafor');
    await app.press('Add a speaker');
    await app.until(() => expect(app.find('#speaker-1')).not.toBeNull());
    app.type('#speaker-1', 'Noor Haddad');
    await app.press('Save');
    await app.says('app-talk-editor [role="status"]', 'Saved.');
    await app.press('All talks');

    await app.shows([...DAY_ONE, ...DAY_TWO]);
    expect(app.all('app-talk p')[0]).toBe('Mira Okafor, Noor Haddad');
  });

  it('6: refuses a taken title, and changes the length with its own control', async () => {
    const app = await run(App6, config6);
    await app.shows(DAY_ONE);
    await edits(app, signals);
    await app.says('app-talk-editor .note', '');

    app.type('#title', forms);
    await app.says('app-talk-editor .note', 'Another talk has that title.');
    await app.press('Save');
    await app.until(() => expect(document.activeElement).toBe(app.find('#title')));
    expect(app.all('app-talk-editor [role="status"]')[0]).toBe('');

    app.type('#title', 'Signals, one year on');
    await app.says('app-talk-editor .note', '');
    await app.press('15 minutes more');
    await app.until(() => expect(app.all('app-minutes output')).toEqual(['60 minutes']));
    await app.press('Save');
    await app.says('app-talk-editor [role="status"]', 'Saved.');
    await app.press('Day 1');
    await app.shows(['Signals, one year on', ...DAY_ONE.slice(1)]);
    expect(app.all('app-talk p')[1]).toBe('09:00 to 10:00');
  });

  it('7: asks before clearing the plan', async () => {
    const app = await run(App7, config7);
    await app.shows(DAY_ONE);
    await app.press(`In my plan: ${signals}`);
    await app.press('My plan');
    await app.shows([signals]);
    const dialog = () => app.find<HTMLDialogElement>('app-confirm-dialog dialog');

    await app.press('Clear my plan');
    await app.until(() => expect(dialog()?.open).toBe(true));
    closeDialog(dialog(), '');
    await app.until(() => expect(dialog()).toBeNull());
    expect(app.titles()).toEqual([signals]);

    await app.press('Clear my plan');
    await app.until(() => expect(dialog()?.open).toBe(true));
    closeDialog(dialog(), 'yes');
    await app.says('app-plan-page [role="status"]', 'Your plan is empty.');
  });

  it('8: writes each time slot once, not again when the plan changes', async () => {
    const counted = vi.mocked(console.count);
    const app = await run(App8, config8);
    await app.shows(DAY_ONE);
    expect(counted.mock.calls).toEqual([['timeSlot'], ['timeSlot'], ['timeSlot']]);

    await app.press(`In my plan: ${signals}`);
    await app.until(() => expect(app.count()).toBe('In your plan: 1'));
    await vi.advanceTimersByTimeAsync(100);

    expect(counted).toHaveBeenCalledTimes(3);
  });

  it('5: says when a talk could not be saved, and keeps what was typed', async () => {
    const refusePut: HttpInterceptorFn = (request, next) =>
      request.method === 'PUT'
        ? throwError(() => new HttpErrorResponse({ status: 500 }))
        : next(request);
    const app = await run(App9, {
      providers: [
        provideRouter(routes9, withComponentInputBinding()),
        provideHttpClient(withInterceptors([refusePut, practiceServer9])),
      ],
    });
    await app.shows(DAY_ONE);
    await edits(app, signals);
    await app.says('app-talk-editor .note', '');

    app.type('#title', 'Signals, one year on');
    await app.says('app-talk-editor .note', '');
    await app.press('Save');

    await app.says('app-talk-editor [role="status"]', 'Could not save. Try again.');
    expect(app.find<HTMLInputElement>('#title').value).toBe('Signals, one year on');
  });

  // The two spec files of step 9 run with these tests. This is what its "done when" warns of.
  it('9: never asks a store given at the root, because the route gives its own', async () => {
    const store = new PlannerStore9();
    store.toggle(2);
    const app = await run(App9, {
      providers: [...config9.providers, { provide: PlannerStore9, useValue: store }],
    });
    await app.shows(DAY_ONE);

    await app.press('My plan');

    await app.says('app-plan-page [role="status"]', 'Your plan is empty.');
  });
});
