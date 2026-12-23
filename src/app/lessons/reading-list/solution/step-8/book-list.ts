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
    <app-read-count />
    <ul>
      @for (book of library.books(); track book.id) {
        <li>
          <a [routerLink]="['/books', book.id]">{{ book.title }}</a> by {{ book.author }}
          @if (library.isRead(book.id)) {
            <b>(read)</b>
          }
        </li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
    <app-add-book />
  `,
  styles: 'li { margin-block: 12px; }',
})
export class BookList {
  protected readonly library = inject(Library);
}
