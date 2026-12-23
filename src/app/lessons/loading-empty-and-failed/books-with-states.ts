import { httpResource } from '@angular/common/http';
import { Component, input } from '@angular/core';

interface Book {
  readonly id: number;
  readonly title: string;
}

@Component({
  selector: 'app-books-with-states',
  template: `
    <p role="status">
      @if (books.isLoading()) {
        Loading…
      } @else if (books.error()) {
        Could not load the books.
      } @else if (books.value().length === 0) {
        No books yet.
      }
    </p>
    <ul>
      @if (books.hasValue()) {
        @for (book of books.value(); track book.id) {
          <li>{{ book.title }}</li>
        }
      }
    </ul>
    <button type="button" class="btn" (click)="books.reload()">Load again</button>
  `,
  styleUrl: '../load-a-list/data.css',
})
export class BooksWithStates {
  readonly url = input.required<string>();
  protected readonly books = httpResource<Book[]>(() => this.url(), { defaultValue: [] });
}
