import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

interface Book {
  readonly id: number;
  readonly title: string;
}

@Component({
  selector: 'app-simple-books',
  template: `
    <ul>
      @for (book of books.value(); track book.id) {
        <li>{{ book.title }}</li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
  `,
  styleUrl: '../load-a-list/data.css',
})
export class SimpleBooks {
  protected readonly books = httpResource<Book[]>(() => '/api/books?delay=1000', {
    defaultValue: [],
  });
}
