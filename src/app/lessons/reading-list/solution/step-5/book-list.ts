import { Component, computed, signal } from '@angular/core';
import { Book } from './book';
import { ReadBox } from './read-box';

@Component({
  selector: 'app-book-list',
  imports: [ReadBox],
  template: `
    <h3>Reading list</h3>
    <p>You have read {{ readIds().length }} of {{ count() }}.</p>
    <ul>
      @for (book of books(); track book.id) {
        <li>
          <b>{{ book.title }}</b> by {{ book.author }}
          <app-read-box
            [bookTitle]="book.title"
            [read]="readIds().includes(book.id)"
            (toggled)="toggleRead(book.id)"
          />
        </li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
    <button type="button" (click)="addDune()">Add Dune</button>
  `,
  styles: 'li { margin-block: 12px; } button { font: inherit; min-height: 44px; }',
})
export class BookList {
  protected readonly books = signal<Book[]>([
    { id: 1, title: 'Frankenstein', author: 'Mary Shelley' },
    { id: 2, title: 'Dracula', author: 'Bram Stoker' },
    { id: 3, title: 'Emma', author: 'Jane Austen' },
  ]);
  protected readonly count = computed(() => this.books().length);
  protected readonly readIds = signal<number[]>([]);

  protected addDune() {
    this.books.update((books) => [
      ...books,
      { id: books.length + 1, title: 'Dune', author: 'Frank Herbert' },
    ]);
  }

  protected toggleRead(id: number) {
    this.readIds.update((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id],
    );
  }
}
