import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AddBook } from './add-book';
import { Library } from './library';
import { ReadCount } from './read-count';

@Component({
  selector: 'app-book-list',
  imports: [AddBook, ReadCount, RouterLink],
  template: `
    <h3>Reading list</h3>
    <p role="status">
      @if (library.file.isLoading()) {
        Loading…
      } @else if (library.file.error()) {
        Could not load the books.
      } @else if (library.books().length === 0) {
        No books yet.
      }
    </p>
    <button type="button" (click)="library.file.reload()">Load again</button>
    @if (!library.file.isLoading() && library.file.hasValue()) {
      <app-read-count />
      <ul>
        @for (book of library.books(); track book.id) {
          <li>
            <a [routerLink]="['/books', book.id]">{{ book.title }}</a> by {{ book.author }}
            @if (library.isRead(book.id)) {
              <b>(read)</b>
            }
          </li>
        }
      </ul>
      <app-add-book />
    }
  `,
  styles:
    'li { margin-block: 12px; } button { margin-block: 8px; font: inherit; min-height: 44px; }',
})
export class BookList {
  protected readonly library = inject(Library);
}
