/// <reference types="node" />
import { readFileSync } from 'node:fs';
import {
  HttpClient,
  httpResource,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { demoApi } from '../../demo-api/demo-api';
import { Progress } from '../../progress';
import { LoadAList } from './load-a-list';

const slug = 'load-a-list';

/** A file of this lesson, as it is on disk. */
const source = (file: string) => readFileSync(`src/app/lessons/${slug}/${file}`, 'utf8').trim();

/** The same, without the line that gives it the demo's look. */
const code = (file: string) => source(file).replace(/\n {2}styleUrls?: .*,/g, '');

async function render() {
  TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([demoApi]))] });
  const fixture = TestBed.createComponent(LoadAList);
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

describe('Load a list', () => {
  afterEach(() => localStorage.clear());

  it('draws the page with no books, then shows the four, and saves progress', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.host.querySelector('[stage] app-book-list')).toBeNull();
    lesson.predict(4);
    expect(lesson.done()).toBe(false);
    lesson.click('.run');

    expect(lesson.text('[stage] li')).toEqual([]);
    expect(lesson.text('[stage] .count')).toEqual(['Books: 0']);
    expect(lesson.verdict()).toBe('');
    expect(lesson.done()).toBe(true);
    await lesson.until(() => expect(lesson.verdict()).toBe('You said 4. At first there are 0.'));
    expect(lesson.text('[stage] .count')).toEqual(['Books: 4']);
    expect(lesson.text('[stage] li')).toEqual([
      'Frankenstein',
      'Dracula',
      'Emma',
      'The Time Machine',
    ]);
  });

  it('says so when the prediction was right, and starts over on a new run', async () => {
    const lesson = await render();
    lesson.predict(0);
    await lesson.run();
    expect(lesson.verdict()).toBe('Right: 0.');

    lesson.click('.run');
    expect(lesson.text('[stage] li')).toEqual([]);
    await lesson.until(() => expect(lesson.text('[stage] li')).toHaveLength(4));
  });

  it('shows the code that the stage runs, and what the server really sends', async () => {
    const lesson = await render();
    expect(lesson.code('[setup]')).toEqual([code('book-list.ts')]);

    const sent = await firstValueFrom(TestBed.inject(HttpClient).get<object[]>('/api/books'));
    const shown: object[] = JSON.parse(lesson.code('.code')[0]!);

    expect(shown).toEqual(sent.slice(0, 2));
  });

  it('needs no provideHttpClient() to have an HttpClient', () => {
    expect(TestBed.inject(HttpClient)).toBeInstanceOf(HttpClient);
  });

  it('has no value before the answer unless it is given one, and does not check the type', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
    const server = TestBed.inject(HttpTestingController);
    const books = TestBed.runInInjectionContext(() => httpResource<string[]>(() => 'books.json'));
    TestBed.tick();

    expect(books.value()).toBeUndefined();
    server.expectOne('books.json').flush({ not: 'a list' });
    await vi.waitFor(() => expect(books.value()).toEqual({ not: 'a list' }));
  });
});
