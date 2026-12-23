import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

interface Book {
  readonly id: number;
  readonly title: string;
}

@Component({
  selector: 'app-book-list',
  template: `
    <p class="count">Books: {{ books.value().length }}</p>
    <ul>
      @for (book of books.value(); track book.id) {
        <li>{{ book.title }}</li>
      }
    </ul>
  `,
  styleUrl: './data.css',
})
export class BookList {
  protected readonly books = httpResource<Book[]>(() => '/api/books?delay=1000', {
    defaultValue: [],
  });
}
