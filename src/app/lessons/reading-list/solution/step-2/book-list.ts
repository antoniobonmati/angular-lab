import { Component } from '@angular/core';

@Component({
  selector: 'app-book-list',
  template: `
    <h3>Reading list</h3>
    <p>{{ books.length }} books</p>
    <ul>
      @for (book of books; track book.title) {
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
  protected readonly books = [
    { title: 'Frankenstein', author: 'Mary Shelley' },
    { title: 'Dracula', author: 'Bram Stoker' },
    { title: 'Emma', author: 'Jane Austen' },
  ];
}
