/// <reference types="node" />
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationConfig, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ReadingList } from './reading-list';
import { App as App1 } from './solution/step-1/app';
import { App as App2 } from './solution/step-2/app';
import { App as App3 } from './solution/step-3/app';
import { Book as Book3 } from './solution/step-3/book';
import { App as App4 } from './solution/step-4/app';
import { App as App5 } from './solution/step-5/app';
import { App as App6 } from './solution/step-6/app';
import { App as App7 } from './solution/step-7/app';
import { appConfig as config7 } from './solution/step-7/app.config';
import { App as App8 } from './solution/step-8/app';
import { appConfig as config8 } from './solution/step-8/app.config';
import { App as App9 } from './solution/step-9/app';
import { appConfig as config9 } from './solution/step-9/app.config';

const solutions = 'src/app/lessons/reading-list/solution';
const read = (step: number, file: string) =>
  readFileSync(`${solutions}/step-${step}/${file}`, 'utf8').trim();
/** The files of the visitor's project as they are after a step. */
const files = (step: number) => (step ? readdirSync(`${solutions}/step-${step}`).sort() : []);

const text = (element: Element) => element.textContent?.replace(/\s+/g, ' ').trim();

/** A step's solution, running. From step 7 on it has pages, set up by its own app.config.ts. */
async function run(app: Type<unknown>, config?: ApplicationConfig, serve = false) {
  TestBed.configureTestingModule({
    providers: [...(config?.providers ?? []), ...(serve ? [provideHttpClientTesting()] : [])],
  });
  const fixture = TestBed.createComponent(app);
  const host: HTMLElement = fixture.nativeElement;
  const settle = async () => {
    // A request that is waiting keeps the app unstable, so draw and go on.
    if (serve) {
      fixture.detectChanges();
      await new Promise((resolve) => setTimeout(resolve));
      TestBed.tick();
    } else {
      await fixture.whenStable();
    }
  };
  if (config) TestBed.inject(Router).initialNavigation();
  await settle();
  const all = (selector: string) => [...host.querySelectorAll(selector)].map(text);
  const press = async (name: string) => {
    const named = [...host.querySelectorAll<HTMLElement>('button, a, label')].find(
      (element) => text(element) === name,
    );
    expect(named, name).toBeDefined();
    named!.click();
    await settle();
  };
  return {
    host,
    all,
    press,
    settle,
    go: async (url: string) => {
      await TestBed.inject(Router).navigateByUrl(url);
      await settle();
    },
    type: async (selector: string, value: string) => {
      const box = host.querySelector<HTMLInputElement>(selector)!;
      box.value = value;
      box.dispatchEvent(new Event('input'));
      await settle();
    },
    /** Answers the request for books.json as the dev server would. */
    answer: async (body: string, status = 200) => {
      const request = TestBed.inject(HttpTestingController).expectOne('books.json');
      request.flush(status === 200 ? JSON.parse(body) : '', { status, statusText: `${status}` });
      await settle();
    },
  };
}

describe('Reading list: the solutions', () => {
  it('shows for each step the files that are new or changed in it, as they are tested', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ReadingList);
    fixture.detectChanges();
    const steps = [...fixture.nativeElement.querySelectorAll('app-project-step')] as Element[];
    expect(steps).toHaveLength(9);

    steps.forEach((element, index) => {
      const step = index + 1;
      const shown = [...element.querySelectorAll('h3')].map((heading) => ({
        path: text(heading),
        code: heading.parentElement!.querySelector('code')!.textContent!.trim(),
      }));
      const written = files(step)
        .filter(
          (file) =>
            !existsSync(`${solutions}/step-${step - 1}/${file}`) ||
            read(step - 1, file) !== read(step, file),
        )
        .map((file) => ({
          path: file === 'books.json' ? 'public/books.json' : `src/app/${file}`,
          code: read(step, file),
        }));
      const byPath = (a: { path?: string }, b: { path?: string }) => a.path!.localeCompare(b.path!);

      expect(shown.sort(byPath), `step ${step}`).toEqual(written.sort(byPath));
      // Each step builds on the one before: no file goes away.
      expect(files(step), `step ${step}`).toEqual(expect.arrayContaining(files(step - 1)));
    });
  });

  it('keeps the books and read marks in one service', () => {
    const services = files(9).filter((file) => read(9, file).includes('@Service()'));

    expect(services).toEqual(['library.ts']);
  });

  it('1: shows a heading and three titles', async () => {
    const app = await run(App1);

    expect(app.all('h3')).toEqual(['Reading list']);
    expect(app.all('li')).toEqual(['Frankenstein', 'Dracula', 'Emma']);
  });

  it('2: lists each title with its author, and says how many', async () => {
    const app = await run(App2);

    expect(app.all('p')).toEqual(['3 books']);
    expect(app.all('li')).toEqual([
      'Frankenstein by Mary Shelley',
      'Dracula by Bram Stoker',
      'Emma by Jane Austen',
    ]);
  });

  it('3: refuses a book without an author, and shows the list as before', async () => {
    // @ts-expect-error: the property "author" is missing.
    const book: Book3 = { id: 3, title: 'Emma' };
    const app = await run(App3);

    expect(book.title).toBe('Emma');
    expect(app.all('li')).toHaveLength(3);
    expect(app.all('p')).toEqual(['3 books']);
  });

  it('4: adds Dune with each press, and counts it', async () => {
    const app = await run(App4);

    await app.press('Add Dune');
    expect(app.all('li')[3]).toBe('Dune by Frank Herbert');
    expect(app.all('p')).toEqual(['4 books']);

    await app.press('Add Dune');
    expect(app.all('p')).toEqual(['5 books']);
  });

  it('5: counts the books ticked as read', async () => {
    const app = await run(App5);
    expect(app.all('h3 + p')).toEqual(['You have read 0 of 3.']);

    await app.press('I have read Emma');
    expect(app.all('h3 + p')).toEqual(['You have read 1 of 3.']);

    await app.press('I have read Emma');
    expect(app.all('h3 + p')).toEqual(['You have read 0 of 3.']);
  });

  it('6: counts in one component what another changed in the service', async () => {
    const app = await run(App6);

    await app.press('I have read Emma');
    expect(app.all('app-read-count')).toEqual(['You have read 1 of 3.']);

    await app.press('Add Dune');
    expect(app.all('app-read-count')).toEqual(['You have read 1 of 4.']);
  });

  it('7: gives each book a page, and says when there is no book or page', async () => {
    const app = await run(App7, config7);

    await app.press('Emma');
    expect(TestBed.inject(Router).url).toBe('/books/3');
    expect(app.all('h3')).toEqual(['Emma']);
    await app.press('I have read Emma');
    await app.press('All books');
    expect(app.all('li')[2]).toBe('Emma by Jane Austen (read)');
    expect(app.all('app-read-count')).toEqual(['You have read 1 of 3.']);

    await app.go('/books/99');
    expect(app.all('p')).toEqual(['There is no such book.', 'All books']);
    await app.go('/shelves');
    expect(app.all('h3')).toEqual(['Page not found']);
    await app.press('All books');
    expect(app.all('h3')).toEqual(['Reading list']);
  });

  it('8: adds a book from the form, and refuses an empty one', async () => {
    const app = await run(App8, config8);

    await app.press('Add the book');
    expect(app.all('form p')).toEqual(['Enter a title.', 'Enter an author.']);
    expect(document.activeElement).toBe(app.host.querySelector('#title'));
    expect(app.all('li')).toHaveLength(3);

    await app.type('#title', 'Dune');
    await app.type('#author', 'Frank Herbert');
    app.host.querySelector('form')!.requestSubmit();
    await app.settle();

    expect(app.all('li')[3]).toBe('Dune by Frank Herbert');
    expect([...app.host.querySelectorAll('input')].map((box) => box.value)).toEqual(['', '']);
    expect(app.all('form p')).toEqual([]);
  });

  it('9: says it is loading, lists the books of the file and adds to them', async () => {
    const app = await run(App9, config9, true);
    expect(app.all('[role="status"]')).toEqual(['Loading…']);
    expect(app.all('li')).toEqual([]);
    expect(app.host.querySelector('form')).toBeNull();

    await app.answer(read(9, 'books.json'));

    expect(app.all('[role="status"]')).toEqual(['']);
    expect(app.all('li')).toHaveLength(4);
    await app.type('#title', 'Dune');
    await app.type('#author', 'Frank Herbert');
    await app.press('Add the book');
    expect(app.all('li')[4]).toBe('Dune by Frank Herbert');
  });

  it('9: gives an added book a number that no book of the file has', async () => {
    const app = await run(App9, config9, true);
    await app.answer('[{ "id": 2, "title": "Emma", "author": "Jane Austen" }]');

    await app.type('#title', 'Dune');
    await app.type('#author', 'Frank Herbert');
    await app.press('Add the book');
    await app.press('Dune');

    expect(TestBed.inject(Router).url).toBe('/books/3');
  });

  it('9: says there are no books, or that it could not load, and tries again', async () => {
    const app = await run(App9, config9, true);
    await app.answer('[]');
    expect(app.all('[role="status"]')).toEqual(['No books yet.']);

    await app.press('Load again');
    expect(app.all('[role="status"]')).toEqual(['Loading…']);
    await app.answer('', 404);
    expect(app.all('[role="status"]')).toEqual(['Could not load the books.']);
    expect(app.host.querySelector('form')).toBeNull();

    await app.press('Load again');
    await app.answer(read(9, 'books.json'));
    expect(app.all('li')).toHaveLength(4);
  });

  it('9: does not say there is no such book while the books are on their way', async () => {
    const app = await run(App9, config9, true);

    await app.go('/books/3');
    expect(app.all('[role="status"]')).toEqual(['Loading…']);

    await app.answer(read(9, 'books.json'));
    expect(app.all('h3')).toEqual(['Emma']);
  });

  it('9: says on a book’s page that the books could not load', async () => {
    const app = await run(App9, config9, true);
    await app.go('/books/3');

    await app.answer('', 500);

    expect(app.all('[role="status"]')).toEqual(['Could not load the books.']);
  });
});
