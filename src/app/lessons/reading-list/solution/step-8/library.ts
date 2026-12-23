import { computed, Service, signal } from '@angular/core';
import { Book } from './book';

@Service()
export class Library {
  readonly books = signal<Book[]>([
    { id: 1, title: 'Frankenstein', author: 'Mary Shelley' },
    { id: 2, title: 'Dracula', author: 'Bram Stoker' },
    { id: 3, title: 'Emma', author: 'Jane Austen' },
  ]);
  private readonly readIds = signal<number[]>([]);
  readonly readCount = computed(() => this.readIds().length);

  isRead(id: number) {
    return this.readIds().includes(id);
  }

  toggleRead(id: number) {
    this.readIds.update((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id],
    );
  }

  add(title: string, author: string) {
    this.books.update((books) => [...books, { id: books.length + 1, title, author }]);
  }
}
