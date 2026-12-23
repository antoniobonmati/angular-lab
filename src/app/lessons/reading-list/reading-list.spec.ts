import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { findLesson, LEVELS } from '../../curriculum';
import { Progress } from '../../progress';

const url = '/learn/first-steps-project/reading-list';
const [level] = LEVELS;

const text = (element: Element | null | undefined) =>
  element?.textContent?.replace(/\s+/g, ' ').trim();

// The practice server answers after a moment, so these tests wait for what they expect to see.
const until = (check: () => void) => vi.waitFor(check, { timeout: 3000, interval: 20 });

async function open() {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding())],
  });
  const complete = vi.spyOn(TestBed.inject(Progress), 'complete');
  const harness = await RouterTestingHarness.create(url);
  await harness.fixture.whenStable();
  const host = harness.routeNativeElement!;
  const app = () => host.querySelector('section[aria-label="The finished app"]');
  const screen = () => host.querySelector('app-demo-router .screen');
  const all = (selector: string) => [...(screen()?.querySelectorAll(selector) ?? [])].map(text);

  return {
    host,
    app,
    screen,
    complete,
    status: () => text(screen()?.querySelector('[role="status"]')),
    titles: () => all('li a'),
    items: () => all('li'),
    heading: () => text(screen()?.querySelector('h3')),
    address: () => text(host.querySelector('app-demo-router .chrome code')),
    /** Presses the button, link or label of the finished app that says this. */
    press: (name: string) => {
      const named = [...app()!.querySelectorAll<HTMLElement>('button, a, label')].find(
        (element) => text(element) === name,
      );
      expect(named, name).toBeDefined();
      named!.click();
    },
    type: (selector: string, value: string) => {
      const box = screen()!.querySelector<HTMLInputElement>(selector)!;
      box.value = value;
      box.dispatchEvent(new Event('input'));
    },
    loaded: () => until(() => expect(all('li a')).toHaveLength(4)),
  };
}

const books = ['Frankenstein', 'Dracula', 'Emma', 'The Time Machine'];

describe('Reading list, the finished app', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('says it is loading, then lists the books with their authors', async () => {
    const page = await open();

    await until(() => expect(page.status()).toBe('Loading…'));
    expect(page.titles()).toEqual([]);
    await page.loaded();

    expect(page.titles()).toEqual(books);
    expect(page.items()[2]).toBe('Emma by Jane Austen');
    expect(page.status()).toBe('');
    expect(page.heading()).toBe('Reading list');
    expect(page.address()).toBe('/');
  });

  it('says there are no books yet', async () => {
    const page = await open();
    await page.loaded();

    page.press('Start with no books');

    await until(() => expect(page.status()).toBe('No books yet.'));
    expect(page.items()).toEqual([]);
  });

  it('says it could not load, and loads when asked again', async () => {
    const page = await open();
    await page.loaded();

    page.press('Start with a failing server');
    await until(() => expect(page.status()).toBe('Could not load the books.'));
    expect(page.items()).toEqual([]);
    expect(page.screen()?.querySelector('form')).toBeNull();

    page.press('Load again');

    await page.loaded();
    expect(page.status()).toBe('');
  });

  it('gives each book its own page', async () => {
    const page = await open();
    await page.loaded();

    page.press('Emma');
    await until(() => expect(page.address()).toBe('/books/3'));
    expect(page.heading()).toBe('Emma');
    expect(text(page.screen())).toContain('by Jane Austen');

    page.press('All books');
    await until(() => expect(page.heading()).toBe('Reading list'));
    expect(page.titles()).toEqual(books);
  });

  it('has a page for a wrong address', async () => {
    const page = await open();
    await page.loaded();

    page.press('Open a wrong address');

    await until(() => expect(page.heading()).toBe('Page not found'));
    expect(page.address()).toBe('/shelves');
    page.press('All books');
    await until(() => expect(page.heading()).toBe('Reading list'));
  });

  it('adds a book with a form, and refuses an empty one', async () => {
    const page = await open();
    await page.loaded();
    const box = (id: string) => page.screen()!.querySelector<HTMLInputElement>(`#${id}`)!;

    page.press('Add the book');
    await until(() =>
      expect(text(page.screen()?.querySelector('form'))).toContain('Enter a title.'),
    );
    expect(text(page.screen()?.querySelector('form'))).toContain('Enter an author.');
    expect(box('title').getAttribute('aria-describedby')).toBe('title-error');
    expect(box('author').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(box('title'));
    expect(page.titles()).toEqual(books);

    page.type('#title', 'Dune');
    page.type('#author', 'Frank Herbert');
    page.press('Add the book');

    await until(() => expect(page.items()[4]).toBe('Dune by Frank Herbert'));
    expect([box('title').value, box('author').value]).toEqual(['', '']);
    expect(text(page.screen()?.querySelector('form'))).not.toContain('Enter');
  });

  it('marks a book as read on its page, and the list and the count say so', async () => {
    const page = await open();
    await page.loaded();
    const count = () => text(page.screen()?.querySelector('app-read-count'));
    expect(count()).toBe('You have read 0 of 4.');

    page.press('Emma');
    await until(() => expect(page.heading()).toBe('Emma'));
    const box = () => page.screen()!.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    page.press('I have read Emma');
    await until(() => expect(box().checked).toBe(true));
    page.press('All books');

    await until(() => expect(page.items()[2]).toBe('Emma by Jane Austen (read)'));
    expect(count()).toBe('You have read 1 of 4.');

    // And it can be taken back.
    page.press('Emma');
    await until(() => expect(box().checked).toBe(true));
    page.press('I have read Emma');
    page.press('All books');
    await until(() => expect(count()).toBe('You have read 0 of 4.'));
  });
});

describe('Reading list, the page', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('is the final project of First steps: the app, what it must do, nine steps and ideas', async () => {
    const page = await open();
    const headings = [...page.host.querySelectorAll('h2')].map(text);

    expect(text(page.host.querySelector('h1'))).toBe('Reading list');
    expect(headings.slice(0, 2)).toEqual(['The finished app', 'What it must do']);
    expect(page.host.querySelectorAll('app-project-step')).toHaveLength(9);
    expect(headings.at(-1)).toBe('Ideas to go further');
    expect(text(page.app())).toContain('public/books.json');
    await page.loaded();
    expect(page.app()!.querySelectorAll('.screen h1, .screen h2')).toHaveLength(0);
    expect(page.complete).not.toHaveBeenCalled();
  });

  it('takes the topics of the level in order, each step linking written lessons', async () => {
    const page = await open();
    const topics = level.groups.flatMap((group) => group.topics).map((topic) => topic.slug);

    const linked = [...page.host.querySelectorAll('app-project-step')].map((step) =>
      [...step.querySelectorAll('a[href]')].map((link) => {
        const [, , topic, lesson] = link.getAttribute('href')!.split('/');
        const found = findLesson(topic, lesson);
        expect(text(link), link.getAttribute('href')!).toBe(found?.lesson.title);
        return topic;
      }),
    );

    expect(linked.map((step) => [...new Set(step)])).toEqual(topics.map((topic) => [topic]));
  });
});
