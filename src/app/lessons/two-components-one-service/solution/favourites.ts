import { Service, signal } from '@angular/core';

@Service()
export class Favourites {
  readonly books = signal<string[]>([]);

  add(book: string) {
    this.books.update((books) => [...books, book]);
  }
}
