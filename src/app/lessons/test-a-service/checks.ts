// The two tests of the shown files, run by the page against real Cart services.
import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { Cart } from './cart';

export interface Outcome {
  readonly test: number;
  readonly book: string;
  readonly found: number;
}

export function runBothTests(injector: EnvironmentInjector, fresh: boolean): Outcome[] {
  const shared = new Cart();
  return ['Emma', 'Dracula'].map((book, index) => {
    // A fresh test has its own injector, as TestBed gives each test.
    const own = fresh ? createEnvironmentInjector([Cart], injector) : null;
    const cart = own?.get(Cart) ?? shared;
    cart.add(book);
    const found = cart.count();
    own?.destroy();
    return { test: index + 1, book, found };
  });
}
