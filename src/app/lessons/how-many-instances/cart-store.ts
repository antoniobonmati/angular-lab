import { inject, Injector, Service, signal } from '@angular/core';

/** Numbers the stores in the order Angular constructs them. Each run of the demo has its own. */
@Service({ autoProvided: false })
export class InstanceNumbers {
  private last = 0;

  next(): number {
    return ++this.last;
  }
}

@Service()
export class CartStore {
  /** Which object this is: #1 is the first one Angular constructed. */
  readonly instance = inject(InstanceNumbers).next();
  /** The injector that constructed this object, so the diagram can show who answered. */
  readonly madeBy = inject(Injector);

  readonly count = signal(0);

  add(): void {
    this.count.update((count) => count + 1);
  }
}
