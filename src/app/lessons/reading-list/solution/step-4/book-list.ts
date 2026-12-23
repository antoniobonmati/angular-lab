import { Component, computed, signal } from '@angular/core';
import { Book } from './book';

@Component({
  selector: 'app-book-list',
  template: `
    <h3>Reading list</h3>
    <p>{{ count() }} books</p>
    <ul>
      @for (book of books(); track book.id) {
        <li>
          <b>{{ book.title }}</b> by {{ book.author }}
        </li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
    <button type="button" (click)="addDune()">Add Dune</button>
  `,
  styles: 'button { font: inherit; min-height: 44px; }',
})
export class BookList {
  protected readonly books = signal<Book[]>([
    { id: 1, title: 'Frankenstein', author: 'Mary Shelley' },
    { id: 2, title: 'Dracula', author: 'Bram Stoker' },
    { id: 3, title: 'Emma', author: 'Jane Austen' },
  ]);
  protected readonly count = computed(() => this.books().length);

  protected addDune() {
    this.books.update((books) => [
      ...books,
      { id: books.length + 1, title: 'Dune', author: 'Frank Herbert' },
    ]);
  }
}
