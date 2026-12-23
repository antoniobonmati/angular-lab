/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { FakeTheServer } from './fake-the-server';

const slug = 'fake-the-server';

async function render() {
  const fixture = TestBed.createComponent(FakeTheServer);
  fixture.componentRef.setInput('slug', slug);
  const settle = async (ms = 0) => {
    await vi.advanceTimersByTimeAsync(ms);
    fixture.detectChanges();
  };
  await settle();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await settle();
  };
  return {
    host,
    click,
    settle,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: async () => {
      await click('.run');
      await settle(600);
    },
    held: () => host.querySelector('.demo .held')?.textContent?.trim(),
    books: () => [...host.querySelectorAll('.demo .books li')].map((li) => li.textContent?.trim()),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('Fake the server', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect([lesson.runDisabled(), lesson.verdict(), lesson.books()]).toEqual([true, '', []]);
  });

  it('has no books while nothing answers the request', async () => {
    const lesson = await render();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 2. It is 0.');
    expect(lesson.held()).toBe('The testing backend holds: GET /api/books');
    expect(lesson.books()).toEqual([]);
  });

  it('has 2 books once the test answers', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.books()).toEqual(['Emma', 'Dracula']);
  });

  it('drops a run that the switch cancelled', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.click('.run');

    await lesson.toggle();
    await lesson.settle(600);

    expect([lesson.verdict(), lesson.checked()]).toEqual(['', 0]);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('shows its tests exactly as they run', async () => {
    const lesson = await render();
    const shown = (area: string) =>
      [...lesson.host.querySelectorAll(`${area} app-code-sample code`)].map((code) =>
        code.textContent?.trim(),
      );
    const source = (file: string) =>
      readFileSync(`src/app/lessons/fake-the-server/${file}`, 'utf8').trim();

    expect(shown('.code')).toContain(source('book-list.spec.ts'));
    expect(shown('.depth')).toContain(source('resource.spec.ts'));
  });
});

// What "In depth" says.
describe('Fake the server: the claims', () => {
  function setup(providers = [provideHttpClient(), provideHttpClientTesting()]) {
    TestBed.configureTestingModule({ providers });
    return {
      http: TestBed.inject(HttpClient),
      server: TestBed.inject(HttpTestingController),
    };
  }

  it('fails verify() while a request is waiting', () => {
    const { http, server } = setup();
    http.get('/api/books').subscribe();

    expect(() => server.verify()).toThrow(/Expected no open requests/);
  });

  it('fails expectOne() when the address is not the one asked for, or asked twice', () => {
    const { http, server } = setup();
    http.get('/api/books').subscribe();
    http.get('/api/books').subscribe();

    expect(() => server.expectOne('/api/book')).toThrow(/found none/);
    expect(() => server.expectOne('/api/books')).toThrow(/found 2 requests/);
  });

  it('sends nothing until somebody subscribes', () => {
    const { http, server } = setup();

    http.post('/api/books', {});

    server.expectNone('/api/books');
  });

  it('needs provideHttpClientTesting() after provideHttpClient()', () => {
    const { http, server } = setup([provideHttpClientTesting(), provideHttpClient()]);
    const request = http.get('http://localhost:1/api/books').subscribe({ error: () => undefined });

    server.expectNone('http://localhost:1/api/books');
    request.unsubscribe();
  });
});
