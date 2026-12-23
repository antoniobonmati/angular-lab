// What the lesson says about the RxJS interop, checked against the installed version.
import { AsyncPipe } from '@angular/common';
import { Component, computed, Injector, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TestBed } from '@angular/core/testing';
import { defer, finalize, NEVER, Observable, of, Subject, throwError } from 'rxjs';

const inContext = <T>(work: () => T) => TestBed.runInInjectionContext(work);

describe('Streams into signals: in depth', () => {
  it('toSignal subscribes once and at once; each async pipe subscribes by itself', async () => {
    let toSignals = 0;
    let pipes = 0;
    inContext(() => toSignal(defer(() => of(++toSignals))));
    expect(toSignals).toBe(1);

    @Component({ imports: [AsyncPipe], template: '{{ value | async }} {{ value | async }}' })
    class Page {
      readonly value = defer(() => of(++pipes));
    }
    await TestBed.createComponent(Page).whenStable();

    expect(pipes).toBe(2);
  });

  it('unsubscribes with its component, and may not be called inside computed', () => {
    let ended = false;
    @Component({ template: '' })
    class Page {
      readonly value = toSignal(NEVER.pipe(finalize(() => (ended = true))));
    }
    const fixture = TestBed.createComponent(Page);
    expect(ended).toBe(false);

    fixture.destroy();

    expect(ended).toBe(true);
    const injector = TestBed.inject(Injector);
    const inside = computed(() => toSignal(of(1), { injector }));
    expect(() => inside()).toThrow(/NG0602/);
  });

  it('reads undefined before the first value, and requireSync throws without one', () => {
    expect(inContext(() => toSignal(new Subject<number>()))()).toBeUndefined();
    expect(() => inContext(() => toSignal(new Subject<number>(), { requireSync: true }))).toThrow(
      /NG0601/,
    );
  });

  it('throws the stream error on every read', () => {
    const value = inContext(() => toSignal(throwError(() => new Error('lost'))));

    expect(value).toThrow('lost');
    expect(value).toThrow('lost');
  });

  it('does not change for an equal value', () => {
    const numbers = new Subject<number>();
    const latest = inContext(() => toSignal(numbers));
    let runs = 0;
    const doubled = computed(() => (runs++, latest()));

    numbers.next(3);
    doubled();
    numbers.next(3);
    doubled();

    expect(runs).toBe(1);
  });

  it('toObservable emits later, and gives a late subscriber the last value', () => {
    const count = signal(1);
    const stream: Observable<number> = inContext(() => toObservable(count));
    const early: number[] = [];
    stream.subscribe((value) => early.push(value));
    expect(early).toEqual([]);

    TestBed.tick();
    const late: number[] = [];
    stream.subscribe((value) => late.push(value));

    expect([early, late]).toEqual([[1], [1]]);
  });
});
