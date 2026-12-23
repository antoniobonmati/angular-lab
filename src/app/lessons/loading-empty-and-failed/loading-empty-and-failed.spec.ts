/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { httpResource, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { demoApi } from '../../demo-api/demo-api';
import { Progress } from '../../progress';
import { LoadingEmptyAndFailed } from './loading-empty-and-failed';

const slug = 'loading-empty-and-failed';

/** A file of this lesson, as it is on disk. */
const source = (file: string) => readFileSync(`src/app/lessons/${slug}/${file}`, 'utf8').trim();

/** The same, without the line that gives it the demo's look. */
const code = (file: string) => source(file).replace(/\n {2}styleUrls?: .*,/g, '');

async function render() {
  TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([demoApi]))] });
  const fixture = TestBed.createComponent(LoadingEmptyAndFailed);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const verdict = () =>
    host.querySelector('.why h2')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  // The demo API answers after a moment, so these tests wait for what they expect to see.
  const until = (check: () => void) => vi.waitFor(check, { timeout: 3000, interval: 20 });
  const click = (selector: string) => {
    host.querySelector<HTMLElement>(selector)!.click();
    fixture.detectChanges();
  };
  return {
    fixture,
    host,
    click,
    until,
    verdict,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: async () => {
      click('.run');
      await until(() => expect(verdict()).not.toBe(''));
    },
    press: (name: string) => {
      [...host.querySelectorAll<HTMLButtonElement>('[stage] button')]
        .find((button) => button.textContent?.trim() === name)!
        .click();
      fixture.detectChanges();
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    done: () => TestBed.inject(Progress).isDone(slug),
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    code: (within: string) =>
      [...host.querySelectorAll(`${within} app-code-sample code`)].map((el) =>
        el.textContent?.trim(),
      ),
  };
}

function resource(url: string) {
  TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([demoApi]))] });
  const books = TestBed.runInInjectionContext(() =>
    httpResource<{ title: string }[]>(() => url, { defaultValue: [] }),
  );
  TestBed.tick();
  return books;
}

describe('Loading, empty and failed', () => {
  afterEach(() => localStorage.clear());

  it('says there are no books while they are still on their way, and saves progress', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    lesson.predict(1);
    expect(lesson.done()).toBe(false);
    lesson.click('.run');

    expect(lesson.text('[stage] li')).toEqual(['No books yet.']);
    expect(lesson.done()).toBe(true);
    await lesson.until(() => expect(lesson.verdict()).toBe('You said 1. The answer is 2.'));
    expect(lesson.text('[stage] li')).toHaveLength(4);
    // The buttons for the server come with the version that can handle them.
    expect(lesson.text('[stage] button')).toEqual([]);
  });

  it('says Loading, then each of the other states, once they are handled', async () => {
    const lesson = await render();
    lesson.predict(2);
    await lesson.run();
    expect(lesson.verdict()).toBe('Right: 2.');

    lesson.click('.switch input');
    expect(lesson.verdict()).toBe('');
    expect(lesson.runDisabled()).toBe(true);
    lesson.predict(1);
    lesson.click('.run');
    const status = () => lesson.text('[stage] [role="status"]')[0];
    const books = () => lesson.text('[stage] li');

    expect(status()).toBe('Loading…');
    await lesson.until(() => expect(lesson.verdict()).toBe('Right: 1.'));
    expect([status(), books().length]).toEqual(['', 4]);

    lesson.press('Ask for none');
    await lesson.until(() => expect(status()).toBe('No books yet.'));
    expect(books()).toEqual([]);

    lesson.press('Make it fail');
    await lesson.until(() => expect(status()).toBe('Could not load the books.'));
    expect(books()).toEqual([]);

    lesson.press('Load again');
    expect(status()).toBe('Loading…');
    await lesson.until(() => expect(status()).toBe('Could not load the books.'));

    lesson.press('Ask for books');
    await lesson.until(() => expect(books()).toHaveLength(4));
    // Five answers, a second apart.
  }, 15_000);

  it('shows the code of the version that is on the stage', async () => {
    const lesson = await render();
    expect(lesson.code('[setup]')).toEqual([code('simple-books.ts')]);

    lesson.click('.switch input');

    expect(lesson.code('[setup]')).toEqual([code('books-with-states.ts')]);
  });

  it('throws from value() when the request failed, and has no value then', async () => {
    const books = resource('/api/books?error=500');

    await vi.waitFor(() => expect(books.error()).toBeDefined());

    expect(() => books.value()).toThrow(/error state/);
    expect(books.hasValue()).toBe(false);
    expect(books.statusCode()).toBe(500);
  });

  it('keeps the list while reload() asks again', async () => {
    const books = resource('/api/books');
    await vi.waitFor(() => expect(books.value()).toHaveLength(4));

    books.reload();

    expect([books.isLoading(), books.value().length]).toEqual([true, 4]);
  });
});
