import { computed, Service, signal } from '@angular/core';

@Service()
export class Cart {
  private readonly books = signal<readonly string[]>([]);
  readonly count = computed(() => this.books().length);

  add(book: string): void {
    this.books.update((books) => [...books, book]);
  }
}
