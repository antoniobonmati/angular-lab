// What the lesson says about building state from events, checked against the installed version.
import { computed, effect, signal, untracked } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { toSignal } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';
import { emptyShop, reduce, type OrderEvent, type ShopState } from './demo';

const paid = (order: number): OrderEvent => ({ type: 'order-paid', order });
const inContext = <T>(work: () => T) => TestBed.runInInjectionContext(work);

describe('Build the state from events: in depth', () => {
  it('the reducer is pure: the same state and event give the same next state, changed in place by nothing', () => {
    const state = emptyShop;
    const first = reduce(state, paid(1));
    const second = reduce(state, paid(1));

    expect(first).toEqual({ placed: 0, paid: 1, shipped: 0 });
    expect(second).toEqual(first);
    expect(state).toEqual(emptyShop);
    expect(first).not.toBe(state);
  });

  it('the same events in another order give the same counts', () => {
    const inOrder = reduce(reduce(emptyShop, paid(1)), paid(2));
    const backwards = reduce(reduce(emptyShop, paid(2)), paid(1));

    expect(backwards).toEqual(inOrder);
  });

  it('a signal of the last event leaves one of two events out: reduce in the listener instead', () => {
    const events = new Subject<OrderEvent>();
    const lastEvent = inContext(() => toSignal(events));
    const fromListener = signal<ShopState>(emptyShop);
    events.subscribe((event) => fromListener.update((current) => reduce(current, event)));

    events.next(paid(1));
    events.next(paid(2));

    // The signal holds only the last event, so reducing from it counts one.
    expect(reduce(emptyShop, lastEvent()!).paid).toBe(1);
    // The listener reduced every event as it arrived, and counts both.
    expect(fromListener().paid).toBe(2);
  });

  it('computed derives from the state, and does not reduce again', () => {
    const state = signal<ShopState>(emptyShop);
    const shipped = computed(() => state().shipped);
    expect(shipped()).toBe(0);

    state.update((current) => reduce(current, { type: 'order-shipped', order: 1 }));

    expect(shipped()).toBe(1);
  });

  it('an effect on the signal of the last event runs once for two events that arrive together', () => {
    const lastEvent = signal<OrderEvent | null>(null);
    const state = signal<ShopState>(emptyShop);
    inContext(() =>
      effect(() => {
        const event = lastEvent();
        if (event) untracked(() => state.update((current) => reduce(current, event)));
      }),
    );
    TestBed.tick();

    lastEvent.set(paid(1));
    lastEvent.set(paid(2));
    TestBed.tick();

    expect(state().paid).toBe(1);
  });
});
