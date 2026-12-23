import { ChangeDetectorRef, Component, inject, input, signal, viewChild } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { CartWithBoolean, CartWithObject } from './demo';
import { InDepth } from './in-depth';

interface Result {
  readonly guess: number;
  readonly free: number;
  readonly message: number;
  readonly object: boolean;
}

@Component({
  selector: 'app-when-computed-runs-again',
  imports: [BuildIt, CartWithBoolean, CartWithObject, CodeSample, Experiment, InDepth],
  templateUrl: './when-computed-runs-again.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class WhenComputedRunsAgain {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly cart = viewChild.required<CartWithBoolean | CartWithObject>('cart');

  protected readonly object = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<Result | null>(null);
  /** A new number draws a new cart. */
  protected readonly round = signal(0);

  protected setObject(object: boolean): void {
    this.object.set(object);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Adds 1 three times to a new cart and counts the runs its functions really made. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const cart = this.cart();
    const before = { ...cart.runs };
    for (let change = 0; change < 3; change++) {
      cart.add();
      cart.message();
    }
    this.result.set({
      guess,
      free: cart.runs.free - before.free,
      message: cart.runs.message - before.message,
      object: this.object(),
    });
    this.progress.complete(this.slug());
  }

  protected readonly booleanCode = `readonly total = signal(40);

readonly free = computed(() => this.total() >= 30);

readonly message = computed(() =>
  this.free() ? 'Free delivery' : 'Delivery costs 5',
);`;

  protected readonly objectCode = `readonly total = signal(40);

readonly free = computed(() => ({ yes: this.total() >= 30 }));

readonly message = computed(() =>
  this.free().yes ? 'Free delivery' : 'Delivery costs 5',
);`;

  // The "Now build it" solution: the source of checkout.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly checkoutCode = `@Component({
  selector: 'app-checkout',
  template: \`
    <p>Total: {{ total() }}</p>
    <p>{{ banner() }}</p>
    <button type="button" (click)="add()">Add 10</button>
  \`,
})
export class Checkout {
  readonly total = signal(0);
  readonly free = computed(() => this.total() >= 30);
  readonly banner = computed(() => {
    console.log('banner ran');
    return this.free() ? 'Free delivery' : 'Delivery costs 5';
  });

  add(): void {
    this.total.update((total) => total + 10);
  }
}`;
}
