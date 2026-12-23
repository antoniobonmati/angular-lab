import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { findLesson, LEVELS } from '../../curriculum';
import { Progress } from '../../progress';

const url = '/learn/consolidation-project/team-task-board';
const level = LEVELS[1];

const text = (element: Element | null | undefined) =>
  element?.textContent?.replace(/\s+/g, ' ').trim();

// The practice server answers after a moment, so these tests wait for what they expect to see.
// What must be there before it answers does not race it: timers run in the order they are due, and
// the page is drawn and checked long before the answer is due, however slow the machine is.
const until = (check: () => void) => vi.waitFor(check, { timeout: 5000, interval: 20 });

async function open() {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding())],
  });
  const complete = vi.spyOn(TestBed.inject(Progress), 'complete');
  const harness = await RouterTestingHarness.create(url);
  await harness.fixture.whenStable();
  const host = harness.routeNativeElement!;
  const app = () => host.querySelector('section[aria-label="The finished app"]')!;
  const screen = () => host.querySelector<HTMLElement>('app-demo-router .screen')!;
  const find = <T extends Element = HTMLElement>(selector: string) =>
    screen().querySelector<T>(selector);
  const columns = () =>
    [...screen().querySelectorAll('app-task-column')].map((column) => ({
      heading: text(column.querySelector('h4')),
      titles: [...column.querySelectorAll('li b')].map(text),
    }));

  return {
    host,
    app,
    screen,
    find,
    complete,
    columns,
    titles: () => columns().flatMap((column) => column.titles),
    column: (name: string) =>
      columns().find((column) => column.heading?.startsWith(name))?.titles ?? [],
    alert: () => text(find('[role="alert"]')),
    status: () => text(find('[role="status"]')),
    heading: () => text(find('h3')),
    address: () => text(host.querySelector('app-demo-router .chrome code')),
    /** The control of the finished app with this accessible name. */
    control: (name: string) => {
      const found = [...app().querySelectorAll<HTMLElement>('button, a, label')].find(
        (element) => (element.getAttribute('aria-label') ?? text(element)) === name,
      );
      expect(found, name).toBeDefined();
      return found!;
    },
    type: (selector: string, value: string) => {
      const box = find<HTMLInputElement>(selector)!;
      box.value = value;
      box.dispatchEvent(new Event('input'));
    },
    loaded: () =>
      until(() => expect(screen().querySelectorAll('app-task-column li')).toHaveLength(5)),
    saved: () => until(() => expect(text(screen())).not.toContain('Saving…')),
  };
}

const todo = ['Paint the fence', 'Water the plants'];
const doing = ['Fix the door sign', 'Order new chairs'];
const done = ['Sort the post'];

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

// A test waits for several answers of the practice server, so it gets more than five seconds.
const slow = { timeout: 30_000 };

describe('Team task board, the finished app', slow, () => {
  it('says it is loading, then shows the tasks in three columns', async () => {
    const page = await open();
    await until(() => expect(page.status()).toBe('Loading…'));
    await page.loaded();

    expect(page.heading()).toBe('Team task board');
    expect(page.columns()).toEqual([
      { heading: 'To do (2)', titles: todo },
      { heading: 'Doing (2)', titles: doing },
      { heading: 'Done (1)', titles: done },
    ]);
    expect(page.address()).toBe('/');
  });

  it('moves a task with a button before the server answers, and keeps the keyboard on it', async () => {
    const page = await open();
    await page.loaded();

    const move = page.control('Move to Doing: Paint the fence');
    move.focus();
    move.click();

    await until(() => expect(page.column('Doing')).toContain('Paint the fence'));
    expect(page.column('To do')).toEqual(['Water the plants']);
    expect(text(page.screen())).toContain('Saving…');
    await until(() => expect(document.activeElement?.id).toBe('task-1'));
    expect(text(page.screen())).toContain('“Paint the fence” moved to Doing.');
    await page.saved();
    expect(page.column('Doing')).toContain('Paint the fence');
    expect(page.alert()).toBe('');
  });

  it('adds, changes and deletes a task before the server answers', async () => {
    const page = await open();
    await page.loaded();

    page.control('New task').click();
    await until(() => expect(page.heading()).toBe('New task'));
    page.control('Save').click();
    await until(() => expect(text(page.find('form'))).toContain('Enter a title.'));
    expect(text(page.find('form'))).toContain('Choose a person.');
    expect(page.find('#title')?.getAttribute('aria-describedby')).toBe('title-error');
    expect(document.activeElement).toBe(page.find('#title'));

    page.type('#title', 'Buy stamps');
    page.type('#person', 'Cleo');
    page.control('Save').click();

    await until(() => expect(page.column('To do')).toContain('Buy stamps'));
    expect(text(page.screen())).toContain('Saving…');
    expect(page.address()).toBe('/');
    await page.saved();

    page.control('Edit: Buy stamps').click();
    await until(() => expect(page.heading()).toBe('Edit task'));
    expect(page.find<HTMLInputElement>('#title')!.value).toBe('Buy stamps');
    page.type('#title', 'Buy many stamps');
    page.control('Save').click();
    await until(() => expect(page.titles()).toContain('Buy many stamps'));
    expect(text(page.screen())).toContain('Saving…');
    await page.saved();

    page.control('Delete: Buy many stamps').click();
    await until(() => expect(page.titles()).not.toContain('Buy many stamps'));
    await until(() => expect(document.activeElement?.id).toBe('column-todo'));
    expect(page.titles()).toHaveLength(5);
    expect(page.alert()).toBe('');
  });

  it('keeps a new card, and the keyboard on it, when the server answers', async () => {
    const page = await open();
    await page.loaded();
    page.control('New task').click();
    await until(() => expect(page.heading()).toBe('New task'));
    page.type('#title', 'Buy stamps');
    page.type('#person', 'Cleo');
    page.control('Save').click();
    await until(() => expect(page.titles()).toContain('Buy stamps'));
    const card = page.control('Delete: Buy stamps').closest('li');
    const move = page.control('Move to Doing: Buy stamps');
    move.focus();
    expect(text(card)).toContain('Saving…');

    await page.saved();

    expect(page.control('Delete: Buy stamps').closest('li')).toBe(card);
    expect(document.activeElement).toBe(move);
  });

  it('undoes what the server refuses, and says so', async () => {
    const page = await open();
    await page.loaded();
    page.app().querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();

    const move = page.control('Move to Done: Paint the fence');
    move.focus();
    move.click();
    await until(() => expect(page.column('Done')).toContain('Paint the fence'));
    expect(page.alert()).toBe('');

    await until(() => expect(page.alert()).toBe('The change to “Paint the fence” was not saved.'));
    expect(page.column('To do')).toEqual(todo);
    await until(() => expect(document.activeElement?.id).toBe('task-1'));

    page.control('Delete: Water the plants').click();
    await until(() => expect(page.column('To do')).toEqual(['Paint the fence']));
    await until(() => expect(page.alert()).toBe('“Water the plants” was not deleted.'));
    // Nothing on the page still says that it is deleted.
    expect(text(page.screen())).not.toMatch(/Delet\w* “Water|“Water the plants” deleted/);
    expect(page.column('To do')).toEqual(todo);

    page.control('New task').click();
    await until(() => expect(page.heading()).toBe('New task'));
    page.type('#title', 'Buy stamps');
    page.type('#person', 'Cleo');
    page.control('Save').click();
    await until(() => expect(page.titles()).toContain('Buy stamps'));
    await until(() => expect(page.alert()).toBe('“Buy stamps” was not added.'));
    expect(page.titles()).toHaveLength(5);
  });

  it('keeps the filter in the address, and Back restores it', async () => {
    const page = await open();
    await page.loaded();

    page.control('Ben').click();
    await until(() => expect(page.address()).toBe('/?person=Ben'));
    expect(page.titles()).toEqual(['Water the plants', 'Sort the post']);
    expect(page.control('Ben').getAttribute('aria-current')).toBe('true');

    page.control('Cleo').click();
    await until(() => expect(page.titles()).toEqual(['Fix the door sign']));

    page.control('Back, in the demo').click();
    await until(() => expect(page.address()).toBe('/?person=Ben'));
    await until(() => expect(page.titles()).toEqual(['Water the plants', 'Sort the post']));

    page.control('Everyone').click();
    await until(() => expect(page.titles()).toHaveLength(5));
    expect(page.address()).toBe('/');
  });

  it('searches the titles while typing, with the words in the address', async () => {
    const page = await open();
    await page.loaded();

    page.type('#search', 'the');
    await until(() => expect(page.status()).toBe('Searching…'));
    await until(() =>
      expect(page.titles()).toEqual([
        'Paint the fence',
        'Water the plants',
        'Fix the door sign',
        'Sort the post',
      ]),
    );
    expect(page.status()).toBe('');
    expect(page.address()).toBe('/?q=the');

    page.type('#search', 'zzz');
    await until(() => expect(page.status()).toBe('No task matches.'));
    expect(page.titles()).toEqual([]);

    page.type('#search', '');
    await until(() => expect(page.titles()).toHaveLength(5));
    expect(page.address()).toBe('/');
  });

  it('asks before unsaved changes are lost', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const page = await open();
    await page.loaded();

    page.control('Edit: Paint the fence').click();
    await until(() => expect(page.heading()).toBe('Edit task'));
    page.control('Back to the board').click();
    await until(() => expect(page.heading()).toBe('Team task board'));
    expect(confirm).not.toHaveBeenCalled();

    page.control('Edit: Paint the fence').click();
    await until(() => expect(page.heading()).toBe('Edit task'));
    page.type('#title', 'Paint the gate');
    page.control('Back to the board').click();
    await until(() => expect(confirm).toHaveBeenCalledWith('Leave without saving?'));
    await harnessQuiet();
    expect(page.heading()).toBe('Edit task');
    expect(page.find<HTMLInputElement>('#title')!.value).toBe('Paint the gate');

    confirm.mockReturnValue(true);
    page.control('Back to the board').click();
    await until(() => expect(page.heading()).toBe('Team task board'));
    expect(page.column('To do')).toEqual(todo);
  });
});

/** Lets a cancelled navigation finish. */
const harnessQuiet = () => new Promise((resolve) => setTimeout(resolve, 50));

describe('Team task board, the page', slow, () => {
  it('is the final project of Consolidation: the app, what it must do, nine steps and ideas', async () => {
    const page = await open();
    const headings = [...page.host.querySelectorAll('h2')].map(text);

    expect(text(page.host.querySelector('h1'))).toBe('Team task board');
    expect(headings.slice(0, 2)).toEqual(['The finished app', 'What it must do']);
    expect(page.host.querySelectorAll('app-project-step')).toHaveLength(9);
    expect(headings.at(-1)).toBe('Ideas to go further');
    expect(text(page.app())).toContain('practice server');
    await page.loaded();
    expect(page.screen().querySelectorAll('h1, h2')).toHaveLength(0);
    expect(page.complete).not.toHaveBeenCalled();
  });

  it('needs all nine topics, with links to written lessons in every step', async () => {
    const page = await open();
    const topics = level.groups.flatMap((group) => group.topics).map((topic) => topic.slug);

    const linked = [...page.host.querySelectorAll('app-project-step')].map((step) =>
      [...step.querySelectorAll('a[href^="/learn/"]')].map((link) => {
        const [, , topic, lesson] = link.getAttribute('href')!.split('/');
        const found = findLesson(topic, lesson);
        expect(text(link), link.getAttribute('href')!).toBe(found?.lesson.title);
        return topic;
      }),
    );

    expect(linked.every((step) => step.length > 0)).toBe(true);
    expect(topics.filter((topic) => !linked.flat().includes(topic))).toEqual([]);
  });
});
