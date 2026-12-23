import { Service, signal } from '@angular/core';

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
}
