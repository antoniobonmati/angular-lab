import { Component, computed, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';

// The same small shop, made twice with `ng generate`. Tests and style files are left out.
const VAGUE = [
  'book.ts',
  'data.ts',
  'helper-pipe.ts',
  'list/list.html',
  'list/list.ts',
  'manager.ts',
  'page/page.html',
  'page/page.ts',
];
const CLEAR = [
  'book-list/book-list.html',
  'book-list/book-list.ts',
  'book.ts',
  'books-api.ts',
  'cart-page/cart-page.html',
  'cart-page/cart-page.ts',
  'cart-store.ts',
  'price-pipe.ts',
];

@Component({
  selector: 'app-names-that-explain',
  imports: [BuildIt, CodeSample, Experiment],
  templateUrl: './names-that-explain.html',
  styleUrls: ['../../lesson/lesson.css', './names-that-explain.css'],
})
export class NamesThatExplain {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);

  protected readonly clear = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);

  protected readonly files = computed(() => (this.clear() ? CLEAR : VAGUE));
  /** The files whose own name, without its folders, contains "cart". */
  protected readonly found = computed(() =>
    this.files().filter((path) => path.split('/').at(-1)!.includes('cart')),
  );

  protected setClear(clear: boolean): void {
    this.clear.set(clear);
    this.guess.set(null);
    this.result.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.result.set({ guess, count: this.found().length });
    this.progress.complete(this.slug());
  }

  protected readonly vagueCode = `export class Page {
  protected readonly data = inject(Data);

  protected onClick(x: string): void {
    this.data.handle(x);
  }
}

// In the template:
<button type="button" (click)="onClick(item.id)">✕</button>`;

  protected readonly clearCode = `export class CartPage {
  protected readonly cart = inject(CartStore);

  protected remove(bookId: string): void {
    this.cart.remove(bookId);
  }
}

// In the template:
<button type="button" (click)="remove(book.id)">Remove</button>`;

  // Copied from real runs in the two projects. The first search prints nothing.
  protected readonly vagueSearch = `$ find src/app -name '*cart*' ! -name '*.spec.ts' ! -name '*.css'
$`;

  protected readonly clearSearch = `$ find src/app -name '*cart*' ! -name '*.spec.ts' ! -name '*.css' | sort
src/app/cart-page/cart-page.html
src/app/cart-page/cart-page.ts
src/app/cart-store.ts`;

  // Copied from dry runs of the CLI, sizes and spec files left out.
  protected readonly cliNames = `ng generate component cart    →  cart/cart.ts      class Cart
ng generate service cart      →  cart.ts           class Cart
ng generate service cart-store → cart-store.ts     class CartStore
ng generate pipe money        →  money-pipe.ts     class MoneyPipe
ng generate guard signed-in   →  signed-in-guard.ts  signedInGuard`;

  // The "Now build it" solution: the files in solution/, which run with the other tests.
  protected readonly solutionCode = `import { Service, signal } from '@angular/core';

@Service()
export class CartStore {
  private readonly books = signal<readonly string[]>([]);
  readonly bookIds = this.books.asReadonly();

  add(bookId: string): void {
    this.books.update((books) => [...books, bookId]);
  }

  remove(bookId: string): void {
    this.books.update((books) => books.filter((id) => id !== bookId));
  }
}`;

  protected readonly solutionTest = `import { TestBed } from '@angular/core/testing';
import { CartStore } from './cart-store';

describe('CartStore', () => {
  it('removes a book from the cart', () => {
    const cart = TestBed.inject(CartStore);
    cart.add('emma');

    cart.remove('emma');

    expect(cart.bookIds()).toEqual([]);
  });
});`;
}
