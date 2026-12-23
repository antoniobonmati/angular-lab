// A service that needs another one, for the test that replaces it.
import { inject, Service } from '@angular/core';

@Service()
export class Prices {
  /** Stands for the shop's real price list. */
  of(book: string): number {
    return book.length;
  }
}

@Service()
export class Checkout {
  private readonly prices = inject(Prices);

  total(books: readonly string[]): number {
    return books.reduce((total, book) => total + this.prices.of(book), 0);
  }
}
