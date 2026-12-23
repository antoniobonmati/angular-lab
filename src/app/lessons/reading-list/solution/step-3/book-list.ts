import { Component } from '@angular/core';
import { Book } from './book';

@Component({
  selector: 'app-book-list',
  template: `
    <h3>Reading list</h3>
    <p>{{ books.length }} books</p>
    <ul>
      @for (book of books; track book.id) {
        <li>
          <b>{{ book.title }}</b> by {{ book.author }}
        </li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
  `,
})
export class BookList {
  protected readonly books: Book[] = [
    { id: 1, title: 'Frankenstein', author: 'Mary Shelley' },
    { id: 2, title: 'Dracula', author: 'Bram Stoker' },
    { id: 3, title: 'Emma', author: 'Jane Austen' },
  ];
}
