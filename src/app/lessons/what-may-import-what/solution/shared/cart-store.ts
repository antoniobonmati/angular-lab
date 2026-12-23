import { Service, signal } from '@angular/core';

@Service()
export class CartStore {
  readonly bookIds = signal<readonly string[]>([]);

  add(bookId: string): void {
    this.bookIds.update((ids) => [...ids, bookId]);
  }
}
