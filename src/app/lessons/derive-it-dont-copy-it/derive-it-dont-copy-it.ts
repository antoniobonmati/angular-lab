import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { BasketWithComputed, BasketWithCopy } from './baskets';

@Component({
  selector: 'app-derive-it-dont-copy-it',
  imports: [BasketWithComputed, BasketWithCopy, BuildIt, CodeSample, Experiment],
  templateUrl: './derive-it-dont-copy-it.html',
  styleUrl: './derive-it-dont-copy-it.css',
})
export class DeriveItDontCopyIt {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly derived = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setDerived(derived: boolean): void {
    this.derived.set(derived);
    this.guess.set(null);
    this.result.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    // A new basket, drawn at once, so that the page can remove an item and read the header.
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const demo = this.demo().nativeElement;
    demo.querySelector('button')!.click();
    this.view.detectChanges();
    this.result.set({ guess, count: Number(demo.querySelector('output')!.textContent) });
    this.progress.complete(this.slug());
  }

  protected readonly copyCode = `readonly items = signal(['Tea', 'Bread', 'Apples']);
readonly count = signal(3);

add(): void {
  this.items.update((items) => [...items, 'Milk']);
  this.count.update((count) => count + 1);
}

// Written a month later.
remove(index: number): void {
  this.items.update((items) => items.filter((_, i) => i !== index));
}`;

  protected readonly computedCode = `readonly items = signal(['Tea', 'Bread', 'Apples']);
readonly count = computed(() => this.items().length);

add(): void {
  this.items.update((items) => [...items, 'Milk']);
}

remove(index: number): void {
  this.items.update((items) => items.filter((_, i) => i !== index));
}`;

  protected readonly moreCode = `readonly query = signal('');
readonly visible = computed(() =>
  this.items().filter((item) => item.includes(this.query())),
);
readonly isEmpty = computed(() => this.visible().length === 0);`;

  protected readonly linkedCode = `readonly product = signal('Tea');
// The visitor may change it. A new product puts it back to 1.
readonly quantity = linkedSignal({
  source: this.product,
  computation: () => 1,
});`;

  // The "Now build it" solution: the source of expenses.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly expensesCode = `@Component({
  selector: 'app-expenses',
  template: \`
    <ul>
      @for (expense of expenses(); track expense.id) {
        <li>
          {{ expense.name }}: {{ expense.price }}
          <button type="button" (click)="remove(expense.id)">Remove</button>
        </li>
      }
    </ul>
    <button type="button" class="add" (click)="addCoffee()">Add a coffee</button>
    <p>{{ expenses().length }} expenses, total {{ total() }}</p>
  \`,
})
export class Expenses {
  private lastId = 2;
  readonly expenses = signal([
    { id: 1, name: 'Train', price: 12 },
    { id: 2, name: 'Lunch', price: 9 },
  ]);
  readonly total = computed(() => this.expenses().reduce((sum, { price }) => sum + price, 0));

  addCoffee(): void {
    const coffee = { id: ++this.lastId, name: 'Coffee', price: 3 };
    this.expenses.update((expenses) => [...expenses, coffee]);
  }

  remove(id: number): void {
    this.expenses.update((expenses) => expenses.filter((expense) => expense.id !== id));
  }
}`;
}
