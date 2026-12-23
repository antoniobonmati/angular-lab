// A list of 200 books with three functions behind it. Each one notes when it runs.
import { Component, computed, inject, input, Service, signal } from '@angular/core';

export const FUNCTIONS = ['sortBooks', 'sumPrices', 'priceLabel'] as const;
type FunctionName = (typeof FUNCTIONS)[number];

export interface Timing {
  /** How many books it worked for. A set, so the second pass of development mode counts once. */
  readonly books: Set<number>;
  ms: number;
}

@Service({ autoProvided: false })
export class Stopwatch {
  private readonly timings = new Map<FunctionName, Timing>();

  /** Runs the work, and notes that `name` ran for this book and how long it took. */
  time<T>(name: FunctionName, book: number, work: () => T): T {
    const start = performance.now();
    const result = work();
    const timing = this.timings.get(name) ?? { books: new Set<number>(), ms: 0 };
    timing.books.add(book);
    timing.ms += performance.now() - start;
    this.timings.set(name, timing);
    return result;
  }

  read(name: FunctionName): Timing | undefined {
    return this.timings.get(name);
  }

  reset(): void {
    this.timings.clear();
  }
}

interface Book {
  readonly id: number;
  readonly title: string;
  readonly price: number;
}

// Listed cheapest first, so Book 001 is at the top.
const BOOKS: readonly Book[] = Array.from({ length: 200 }, (_, index) => ({
  id: index + 1,
  title: `Book ${String(index + 1).padStart(3, '0')}`,
  price: 10 + Math.floor(index / 4),
}));

@Component({
  selector: 'app-price-list',
  template: `
    <button type="button" class="btn next" (click)="selectNext()">Select the next book</button>
    <p class="selected">Selected: {{ selected().title }}</p>
    <ul tabindex="0" aria-label="Demo: books, cheapest first">
      @for (book of books(); track book.id) {
        <li [class.on]="book.id === selected().id">
          <span>{{ book.title }}</span>
          <span>{{ book.label ?? priceLabel(book) }}</span>
        </li>
      }
    </ul>
    <p>All 200 together: {{ total() }} €</p>
  `,
  styles: `
    ul {
      max-height: 11em;
      margin: 10px 0;
      overflow: auto;
      border: 2px solid var(--line);
      border-radius: 12px;
    }

    li {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 2px 12px;
    }

    li.on {
      background: var(--ink);
      color: var(--paper);
    }

    .selected {
      margin-top: 10px;
      font-weight: 700;
    }
  `,
})
export class PriceList {
  /** Whether the labels are built with the list, or by the template. */
  readonly prepared = input(false);

  private readonly watch = inject(Stopwatch);
  private readonly index = signal(0);

  protected readonly books = computed(() => {
    const prepared = this.prepared();
    const sorted = this.watch.time('sortBooks', 0, () =>
      [...BOOKS].sort((a, b) => a.price - b.price || a.title.localeCompare(b.title)),
    );
    return sorted.map((book) => ({ ...book, label: prepared ? this.priceLabel(book) : null }));
  });

  protected readonly total = computed(() =>
    this.watch.time('sumPrices', 0, () => BOOKS.reduce((sum, book) => sum + book.price, 0)),
  );

  protected readonly selected = computed(() => this.books()[this.index()]);

  protected priceLabel(book: Book): string {
    // A new formatter for every call: it looks innocent, and it is the costly part.
    return this.watch.time('priceLabel', book.id, () =>
      new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(book.price),
    );
  }

  protected selectNext(): void {
    this.index.update((index) => (index + 1) % BOOKS.length);
  }
}
