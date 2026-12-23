import { provideHttpClient, HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { computed, signal } from '@angular/core';
import { firstValueFrom, Observable, Subject } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhatIsAStream } from './what-is-a-stream';

const slug = 'what-is-a-stream';

async function render() {
  const fixture = TestBed.createComponent(WhatIsAStream);
  fixture.componentRef.setInput('slug', slug);
  const host: HTMLElement = fixture.nativeElement;
  const settle = async (ms = 0) => {
    await vi.advanceTimersByTimeAsync(ms);
    fixture.detectChanges();
  };
  await settle();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await settle();
  };
  return {
    host,
    settle,
    click,
    toggle: () => click('[setup] input[type="checkbox"]'),
    sent: () => host.querySelector('.demo output')?.textContent?.trim(),
    shown: () => [...host.querySelectorAll('.demo li')].map((li) => li.textContent?.trim()),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    waiting: () => host.querySelector('.stage-status')?.textContent?.trim(),
    inert: () => host.querySelector('.demo')?.hasAttribute('inert'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

const ALL = ['Packed', 'On the way', 'Delivered'];

describe('What is a stream?', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows no update and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect([lesson.sent(), lesson.shown()]).toEqual(['0', []]);
    expect(lesson.inert()).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    await lesson.settle(2000);
    expect(lesson.sent()).toBe('0');
  });

  it('shows 1 of the 3 updates when the page waits with a Promise', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    expect([lesson.waiting(), lesson.verdict()]).toEqual(['The courier is on the way…', '']);
    await lesson.settle(1200);

    expect(lesson.verdict()).toContain('You said 3. It is 1.');
    expect([lesson.sent(), lesson.shown(), lesson.waiting()]).toEqual(['3', ['Packed'], '']);
    expect(lesson.inert()).toBe(false);
  });

  it('shows all 3, one at a time, when the page subscribes', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(400);
    expect(lesson.shown()).toEqual(['Packed']);
    await lesson.settle(800);

    expect(lesson.verdict()).toContain('Right: 3.');
    expect([lesson.sent(), lesson.shown()]).toEqual(['3', ALL]);
  });

  it('asks for a new prediction, and drops the delivery under way, when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    await lesson.settle(400);

    await lesson.toggle();
    await lesson.settle(2000);

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect([lesson.sent(), lesson.shown(), lesson.waiting()]).toEqual(['0', [], '']);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();
    await lesson.settle(1200);

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about streams.
describe('What is a stream?: the claims', () => {
  it('does nothing until subscribed, and starts again for each subscriber', () => {
    let runs = 0;
    const numbers$ = new Observable<number>((subscriber) => {
      subscriber.next(++runs);
      subscriber.complete();
    });
    expect(runs).toBe(0);
    const seen: number[] = [];

    numbers$.subscribe((n) => seen.push(n));
    numbers$.subscribe((n) => seen.push(n));

    expect([runs, seen]).toEqual([2, [1, 2]]);
  });

  it('sends nothing after it has completed or failed', () => {
    for (const end of ['complete', 'error'] as const) {
      const source = new Subject<number>();
      const seen: unknown[] = [];
      source.subscribe({ next: (n) => seen.push(n), error: () => seen.push('failed') });

      source.next(1);
      source[end](undefined as never);
      source.next(2);

      expect(seen).toEqual(end === 'complete' ? [1] : [1, 'failed']);
    }
  });

  it('gives a Promise the first value, and stops listening', async () => {
    const source = new Subject<number>();
    const first = firstValueFrom(source);

    source.next(1);
    source.next(2);

    await expect(first).resolves.toBe(1);
    expect(source.observed).toBe(false);
  });

  it('sends an HttpClient request only on subscribe, with one answer and then the end', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const server = TestBed.inject(HttpTestingController);
    const request$ = TestBed.inject(HttpClient).get('/api/books');
    server.expectNone('/api/books');
    const seen: unknown[] = [];

    request$.subscribe({ next: (body) => seen.push(body), complete: () => seen.push('end') });
    server.expectOne('/api/books').flush(['Emma']);

    expect(seen).toEqual([['Emma'], 'end']);
    request$.subscribe();
    server.expectOne('/api/books');
  });

  it('keeps only the latest value in a signal', () => {
    const status = signal('Packed');
    const seen: string[] = [];
    const read = computed(() => seen.push(status()));
    read();

    status.set('On the way');
    status.set('Delivered');
    read();

    expect(seen).toEqual(['Packed', 'Delivered']);
  });
});
