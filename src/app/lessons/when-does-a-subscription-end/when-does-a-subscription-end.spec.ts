import { AsyncPipe } from '@angular/common';
import { Component, DestroyRef, effect, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval, Observable, of, Subject, switchMap, takeUntil } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhenDoesASubscriptionEnd } from './when-does-a-subscription-end';

const slug = 'when-does-a-subscription-end';

async function render() {
  const fixture = TestBed.createComponent(WhenDoesASubscriptionEnd);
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
    panel: () => click('.demo .panel-switch'),
    open: () => host.querySelector('.demo app-panel') !== null,
    listeners: () => host.querySelector('.demo .listeners')?.textContent?.trim(),
    seconds: () => host.querySelector('.demo app-panel output')?.textContent?.trim(),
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

describe('When does a subscription end?', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows no panel, no subscription, and asks for a prediction', async () => {
    const lesson = await render();

    expect([lesson.open(), lesson.listeners()]).toEqual([false, '0']);
    expect(lesson.inert()).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
  });

  it('leaves 3 subscriptions behind when the panel only subscribes', async () => {
    const lesson = await render();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 0. It is 3.');
    expect([lesson.open(), lesson.listeners()]).toEqual([false, '3']);
    expect(lesson.inert()).toBe(false);
    await lesson.panel();
    expect(lesson.listeners()).toBe('4');
    await lesson.settle(2000);
    expect(lesson.seconds()).toBe('2');
  });

  it('leaves none when the subscription ends with the panel', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 0.');
    expect(lesson.listeners()).toBe('0');
    await lesson.panel();
    expect(lesson.listeners()).toBe('1');
    await lesson.panel();
    expect(lesson.listeners()).toBe('0');
  });

  it('asks for a new prediction, with a fresh clock, when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.listeners()).toBe('0');
    // The old clock stopped with its demo: nothing is left ticking.
    await lesson.settle(1000);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(3);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();
    await lesson.settle(0);

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about the end of a subscription.
describe('When does a subscription end?: the claims', () => {
  /** A stream that never ends by itself, and says whether somebody listens. */
  function endless() {
    let listening = 0;
    const source = new Observable<number>(() => {
      listening++;
      return () => listening--;
    });
    return { source, listening: () => listening };
  }

  it('unsubscribes the async pipe with its component', async () => {
    const stream = endless();
    @Component({ imports: [AsyncPipe], template: '{{ source | async }}' })
    class Shows {
      readonly source = stream.source;
    }
    const fixture = TestBed.createComponent(Shows);
    await fixture.whenStable();
    expect(stream.listening()).toBe(1);

    fixture.destroy();

    expect(stream.listening()).toBe(0);
  });

  it('needs an injection context for takeUntilDestroyed(), or a DestroyRef', () => {
    expect(() => takeUntilDestroyed()).toThrow(/NG0203/);

    const stream = endless();
    const ref = TestBed.inject(DestroyRef);
    stream.source.pipe(takeUntilDestroyed(ref)).subscribe();
    expect(stream.listening()).toBe(1);
    TestBed.resetTestingModule();
    expect(stream.listening()).toBe(0);
  });

  it('leaves the inner stream running when the end comes before switchMap', () => {
    const stop = new Subject<void>();
    const early = endless();
    const last = endless();
    of(1)
      .pipe(
        takeUntil(stop),
        switchMap(() => early.source),
      )
      .subscribe();
    new Observable<number>((subscriber) => subscriber.next(1))
      .pipe(
        switchMap(() => last.source),
        takeUntil(stop),
      )
      .subscribe();

    stop.next();

    expect([early.listening(), last.listening()]).toEqual([1, 0]);
  });

  it('ends by itself when the stream completes', async () => {
    vi.useFakeTimers();
    let ended = false;
    const subscription = of(1).subscribe({ complete: () => (ended = true) });

    expect([ended, subscription.closed]).toEqual([true, true]);
    const ticking = interval(1000).subscribe();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(ticking.closed).toBe(false);
    ticking.unsubscribe();
    vi.useRealTimers();
  });

  it('destroys an effect with its component, with nothing to unsubscribe', async () => {
    const count = signal(0);
    let runs = 0;
    @Component({ template: '' })
    class Watches {
      constructor() {
        effect(() => {
          count();
          runs++;
        });
      }
    }
    const fixture = TestBed.createComponent(Watches);
    await fixture.whenStable();
    fixture.destroy();

    count.set(1);
    TestBed.tick();

    expect(runs).toBe(1);
  });
});
