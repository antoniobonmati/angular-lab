/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { httpResource, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { demoApi } from '../../demo-api/demo-api';
import { Progress } from '../../progress';
import { LoadAgainWhenSomethingChanges } from './load-again-when-something-changes';

const slug = 'load-again-when-something-changes';

/** A file of this lesson, as it is on disk. */
const source = (file: string) => readFileSync(`src/app/lessons/${slug}/${file}`, 'utf8').trim();

/** The same, without the line that gives it the demo's look. */
const code = (file: string) => source(file).replace(/\n {2}styleUrls?: .*,/g, '');

async function render() {
  TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([demoApi]))] });
  const fixture = TestBed.createComponent(LoadAgainWhenSomethingChanges);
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

function standIn() {
  TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
  return TestBed.inject(HttpTestingController);
}

describe('Load again when something changes', () => {
  afterEach(() => localStorage.clear());

  it('asks again by itself when the author is in a signal, and saves progress', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.host.querySelector('[stage] app-books-by-author')).toBeNull();
    lesson.predict(4);
    expect(lesson.done()).toBe(false);
    lesson.click('.run');
    expect(lesson.done()).toBe(true);

    await lesson.until(() => expect(lesson.verdict()).toBe('You said 4. It shows 1.'));
    expect(lesson.text('[stage] li')).toEqual(['Emma by Jane Austen']);

    lesson.press('All books');
    await lesson.until(() => expect(lesson.text('[stage] li')).toHaveLength(4));
  });

  it('keeps all four when the author is in a plain field, after a new prediction', async () => {
    const lesson = await render();
    lesson.predict(1);
    await lesson.run();
    expect(lesson.verdict()).toBe('Right: 1.');

    lesson.click('.switch input');
    expect(lesson.verdict()).toBe('');
    expect(lesson.runDisabled()).toBe(true);
    lesson.predict(4);
    await lesson.run();

    expect(lesson.verdict()).toBe('Right: 4.');
    expect(lesson.text('[stage] li')).toHaveLength(4);
  });

  it('shows the code of the version that is on the stage', async () => {
    const lesson = await render();
    expect(lesson.code('[setup]')).toEqual([code('books-by-author.ts')]);

    lesson.click('.switch input');

    expect(lesson.code('[setup]')).toEqual([code('books-by-plain-author.ts')]);
  });

  it('drops the old list while the new address is on its way', async () => {
    const server = standIn();
    const shelf = signal('a');
    const books = TestBed.runInInjectionContext(() =>
      httpResource<string[]>(() => shelf(), { defaultValue: [] }),
    );
    TestBed.tick();
    server.expectOne('a').flush(['Emma']);
    await vi.waitFor(() => expect(books.value()).toEqual(['Emma']));

    shelf.set('b');

    expect([books.isLoading(), books.value()]).toEqual([true, []]);
  });

  it('asks for nothing while the address is undefined', () => {
    const server = standIn();
    const books = TestBed.runInInjectionContext(() => httpResource(() => undefined));
    TestBed.tick();

    expect([books.status(), books.isLoading()]).toEqual(['idle', false]);
    server.verify();
  });

  it('encodes what goes into params', () => {
    const server = standIn();
    TestBed.runInInjectionContext(() =>
      httpResource(() => ({ url: '/api/books', params: { q: 'a&b #1' } })),
    );
    TestBed.tick();

    expect(server.expectOne(() => true).request.urlWithParams).toBe('/api/books?q=a%26b%20%231');
  });
});
