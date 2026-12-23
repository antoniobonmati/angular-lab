import { httpResource } from '@angular/common/http';
import { computed, Service, signal } from '@angular/core';
import { Book } from './book';

@Service()
export class Library {
  readonly file = httpResource<Book[]>(() => 'books.json', { defaultValue: [] });
  private readonly added = signal<Book[]>([]);
  // The books of the file, when there are any to read, and then yours.
  readonly books = computed(() => [
    ...(this.file.hasValue() ? this.file.value() : []),
    ...this.added(),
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
    // One more than the highest, whatever numbers your file uses.
    const id = Math.max(0, ...this.books().map((book) => book.id)) + 1;
    this.added.update((added) => [...added, { id, title, author }]);
  }
}
