/// <reference types="node" />
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationConfig, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { App as App1 } from './solution/step-1/app';
import { App as App2 } from './solution/step-2/app';
import { App as App3 } from './solution/step-3/app';
import { appConfig as config3 } from './solution/step-3/app.config';
import { App as App4 } from './solution/step-4/app';
import { appConfig as config4 } from './solution/step-4/app.config';
import { App as App5 } from './solution/step-5/app';
import { appConfig as config5 } from './solution/step-5/app.config';
import { App as App6 } from './solution/step-6/app';
import { appConfig as config6 } from './solution/step-6/app.config';
import { App as App7 } from './solution/step-7/app';
import { appConfig as config7 } from './solution/step-7/app.config';
import { App as App8 } from './solution/step-8/app';
import { appConfig as config8 } from './solution/step-8/app.config';
import { routes as routes8 } from './solution/step-8/app.routes';
import { TeamTaskBoard } from './team-task-board';

const solutions = 'src/app/lessons/team-task-board/solution';
const read = (step: number, file: string) =>
  readFileSync(`${solutions}/step-${step}/${file}`, 'utf8').trimEnd();
/** The files of the visitor's project as they are after a step. Step 0 is what `ng new` made. */
const files = (step: number) =>
  (readdirSync(`${solutions}/step-${step}`, { recursive: true }) as string[])
    .filter((file) => statSync(`${solutions}/step-${step}/${file}`).isFile())
    .sort();
const lines = (code: string) =>
  code
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

const text = (element: Element) => element.textContent?.replace(/\s+/g, ' ').trim();
const until = (check: () => void) => vi.waitFor(check, { timeout: 5000, interval: 20 });
// The practice server takes a moment for each answer.
const slow = { timeout: 30_000 };

const todo = ['Paint the fence', 'Water the plants'];
const doing = ['Fix the door sign', 'Order new chairs'];
const done = ['Sort the post'];

/** A step's solution, running, set up by its own app.config.ts or by the providers given. */
async function run(app: Type<unknown>, config?: ApplicationConfig) {
  TestBed.configureTestingModule({ providers: config?.providers ?? [] });
  const fixture = TestBed.createComponent(app);
  const host: HTMLElement = fixture.nativeElement;
  if (config) TestBed.inject(Router).initialNavigation();
  const find = <T extends Element = HTMLElement>(selector: string) =>
    host.querySelector<T>(selector)!;
  const control = (name: string) => {
    const found = [...host.querySelectorAll<HTMLElement>('button, a')].find(
      (element) => (element.getAttribute('aria-label') ?? text(element)) === name,
    );
    expect(found, name).toBeDefined();
    return found!;
  };
  return {
    host,
    find,
    control,
    /** Clicks, and draws at once: nothing has had time to answer. */
    press: (name: string) => {
      control(name).click();
      TestBed.tick();
    },
    type: (selector: string, value: string) => {
      const box = find<HTMLInputElement>(selector);
      box.value = value;
      box.dispatchEvent(new Event('input'));
      TestBed.tick();
    },
    columns: () =>
      [...host.querySelectorAll('app-task-column')].map((column) => ({
        heading: text(column.querySelector('h4')!),
        titles: [...column.querySelectorAll('li b')].map(text),
      })),
    column: (name: string) =>
      [...host.querySelectorAll('app-task-column')]
        .filter((column) => text(column.querySelector('h4')!)!.startsWith(name))
        .flatMap((column) => [...column.querySelectorAll('li b')].map(text)),
    status: () => text(find('[role="status"]')),
    loaded: () => until(() => expect(host.querySelectorAll('app-task-column li')).toHaveLength(5)),
    saved: () => until(() => expect(text(host)).not.toContain('Saving…')),
    heading: (name: string) => until(() => expect(text(find('h3'))).toBe(name)),
    url: () => TestBed.inject(Router).url,
    settled: () => fixture.whenStable(),
  };
}

/** The server of a test, which answers what the test says. */
const testServer: ApplicationConfig = {
  providers: [
    provideRouter(routes8, withComponentInputBinding()),
    provideHttpClient(),
    provideHttpClientTesting(),
  ],
};

async function runWithTestServer(app: Type<unknown>) {
  const page = await run(app, testServer);
  const server = TestBed.inject(HttpTestingController);
  const tasks = [{ id: 1, title: 'Paint the fence', person: 'Ada', column: 'todo' }];
  return {
    ...page,
    tasks,
    /** Answers the request that is waiting for this address. */
    answer: async (url: string, body: object | null = null, status = 200) => {
      await until(() => {
        TestBed.tick();
        server
          .expectOne((request) => request.url === url)
          .flush(body, {
            status,
            statusText: `${status}`,
          });
      });
      await page.settled();
    },
  };
}

afterEach(() => vi.restoreAllMocks());

describe('Team task board: the solutions', () => {
  it('shows for each step what is new or changed in it, as it is tested', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(TeamTaskBoard);
    fixture.detectChanges();
    const steps = [...fixture.nativeElement.querySelectorAll('app-project-step')] as Element[];
    expect(steps).toHaveLength(9);

    steps.forEach((element, index) => {
      const step = index + 1;
      const changed = files(step).filter(
        (file) =>
          !existsSync(`${solutions}/step-${step - 1}/${file}`) ||
          read(step - 1, file) !== read(step, file),
      );
      const shown = new Map(
        [...element.querySelectorAll('h3')].map((heading) => [
          text(heading)!.replace(' (what changes)', '').replace('src/app/', ''),
          {
            part: text(heading)!.endsWith('(what changes)'),
            code: heading.parentElement!.querySelector('code')!.textContent!.trimEnd(),
          },
        ]),
      );

      expect([...shown.keys()].sort(), `step ${step}`).toEqual(changed);
      // Each step builds on the one before: no file goes away.
      expect(files(step), `step ${step}`).toEqual(expect.arrayContaining(files(step - 1)));
      for (const file of changed) {
        const { part, code } = shown.get(file)!;
        const written = read(step, file);
        const where = `step ${step}, ${file}`;
        if (!part) {
          expect(code, where).toBe(written);
          continue;
        }
        // Only the changed pieces: each is in the file as it stands, and no new line is left out.
        for (const piece of code.split('\n// …\n')) {
          expect(written.includes(piece.trimEnd()), `${where}:\n${piece}`).toBe(true);
        }
        const before = new Set(lines(read(step - 1, file)));
        const added = lines(written).filter((line) => !before.has(line));
        expect(lines(code), where).toEqual(expect.arrayContaining(added));
      }
    });
  });

  it('1: shows the tasks in three columns, with who does each', async () => {
    const app = await run(App1);
    await app.settled();

    expect(app.columns()).toEqual([
      { heading: 'To do (2)', titles: todo },
      { heading: 'Doing (2)', titles: doing },
      { heading: 'Done (1)', titles: done },
    ]);
    expect([...app.find('li').querySelectorAll('p')].map(text)).toEqual(['Paint the fence', 'Ada']);
  });

  it('2: moves a task with its button', async () => {
    const app = await run(App2);
    await app.settled();

    app.press('Move to Doing: Paint the fence');

    expect(app.columns().map((column) => column.heading)).toEqual([
      'To do (1)',
      'Doing (3)',
      'Done (1)',
    ]);
  });

  it('3: says it is loading, then shows the tasks of the server', slow, async () => {
    const app = await run(App3, config3);
    TestBed.tick();
    expect(app.status()).toBe('Loading…');

    await app.loaded();

    expect(app.status()).toBe('');
    app.press('Move to Doing: Paint the fence');
    expect(app.column('Doing')).toContain('Paint the fence');
  });

  it('3: says it could not load, and tries again', async () => {
    const app = await runWithTestServer(App3);
    await app.answer('/api/tasks', null, 404);
    expect(app.status()).toBe('Could not load the tasks.');

    app.press('Try again');
    await app.answer('/api/tasks', app.tasks);

    expect(app.column('To do')).toEqual(['Paint the fence']);
  });

  it('4: moves and deletes before the server answers', slow, async () => {
    const app = await run(App4, config4);
    await app.loaded();

    app.press('Move to Done: Paint the fence');
    expect(app.column('Done')).toContain('Paint the fence');
    expect(text(app.host)).toContain('Saving…');
    await app.saved();

    app.press('Delete: Water the plants');
    expect(app.column('To do')).toEqual([]);
  });

  it('4: undoes what the server refuses, and says so', async () => {
    const app = await runWithTestServer(App4);
    await app.answer('/api/tasks', app.tasks);

    app.press('Move to Done: Paint the fence');
    expect(app.column('Done')).toEqual(['Paint the fence']);
    await app.answer('/api/tasks/1', null, 500);
    expect(app.column('To do')).toEqual(['Paint the fence']);
    expect(text(app.find('[role="alert"]'))).toBe('The change to “Paint the fence” was not saved.');

    app.press('Delete: Paint the fence');
    expect(app.column('To do')).toEqual([]);
    await app.answer('/api/tasks/1', null, 500);
    expect(app.column('To do')).toEqual(['Paint the fence']);
    expect(text(app.find('[role="alert"]'))).toBe('“Paint the fence” was not deleted.');
  });

  it('5: keeps the filter in the address', slow, async () => {
    const app = await run(App5, config5);
    await app.loaded();

    app.press('Ben');

    await until(() => expect(app.url()).toBe('/?person=Ben'));
    await until(() => expect(app.column('To do')).toEqual(['Water the plants']));
    expect(app.column('Doing')).toEqual([]);
    expect(app.control('Ben').getAttribute('aria-current')).toBe('true');
  });

  it('6: adds and changes a task with a form, and asks before losing changes', slow, async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const app = await run(App6, config6);
    await app.loaded();

    app.press('New task');
    await app.heading('New task');
    app.press('Save');
    await until(() => expect(text(app.host)).toContain('Enter a title.'));
    expect(text(app.host)).toContain('Choose a person.');
    expect(document.activeElement).toBe(app.find('#title'));
    app.type('#title', 'Buy stamps');
    app.type('#person', 'Cleo');
    app.press('Save');
    await until(() => expect(app.column('To do')).toEqual([...todo, 'Buy stamps']));
    expect(text(app.host)).toContain('Saving…');
    expect(confirm).not.toHaveBeenCalled();
    const card = app.control('Delete: Buy stamps').closest('li');
    await app.saved();
    // The same card, not one drawn again for the server's id.
    expect(app.control('Delete: Buy stamps').closest('li')).toBe(card);

    app.press('Edit: Buy stamps');
    await app.heading('Edit task');
    app.type('#title', 'Buy glue');
    app.press('Back to the board');
    await until(() => expect(confirm).toHaveBeenCalledWith('Leave without saving?'));
    expect(app.find<HTMLInputElement>('#title').value).toBe('Buy glue');
    app.press('Save');
    await until(() => expect(app.column('To do')).toContain('Buy glue'));
    expect(confirm).toHaveBeenCalledTimes(1);
  });

  it('6: takes a task away again when the server does not add it', async () => {
    const app = await runWithTestServer(App6);
    await app.answer('/api/tasks', app.tasks);

    app.press('New task');
    await app.heading('New task');
    app.type('#title', 'Buy stamps');
    app.type('#person', 'Cleo');
    app.press('Save');
    await until(() => expect(app.column('To do')).toEqual(['Paint the fence', 'Buy stamps']));
    await app.answer('/api/tasks', null, 500);

    expect(app.column('To do')).toEqual(['Paint the fence']);
    expect(text(app.find('[role="alert"]'))).toBe('“Buy stamps” was not added.');
  });

  it('7: searches the titles as the words are typed', slow, async () => {
    const app = await run(App7, config7);
    await app.loaded();

    app.type('#search', 'the');
    await until(() => expect(app.status()).toBe('Searching…'));
    await until(() => expect(app.status()).toBe(''));
    expect(app.columns().flatMap((column) => column.titles)).toEqual([
      'Paint the fence',
      'Water the plants',
      'Fix the door sign',
      'Sort the post',
    ]);
    expect(app.url()).toBe('/?q=the');

    app.type('#search', 'zzz');
    await until(() => expect(app.status()).toBe('No task matches.'));
    app.type('#search', '');
    await until(() => expect(app.columns().flatMap((column) => column.titles)).toHaveLength(5));
  });

  it('7: says when it could not search, and shows every task', async () => {
    const app = await runWithTestServer(App7);
    await app.answer('/api/tasks', app.tasks);

    app.type('#search', 'the');
    await app.answer('/api/tasks', null, 500);

    await until(() => expect(app.status()).toBe('Could not search.'));
    expect(app.column('To do')).toEqual(['Paint the fence']);
  });

  it('8: keeps the keyboard on a moved card, and says where it went', slow, async () => {
    const app = await run(App8, config8);
    await app.loaded();

    const move = app.control('Move to Doing: Paint the fence');
    move.focus();
    move.click();

    await until(() => expect(document.activeElement?.id).toBe('task-1'));
    expect(text(app.host)).toContain('“Paint the fence” moved to Doing.');
    expect(app.column('Doing')).toContain('Paint the fence');
    await app.saved();

    app.press('Delete: Paint the fence');
    await until(() => expect(document.activeElement?.id).toBe('column-doing'));
    app.press('New task');
    await until(() => expect(document.activeElement).toBe(app.find('h3')));
    expect(text(app.find('h3'))).toBe('New task');
  });
});
