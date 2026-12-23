import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Library } from './library';
import { ReadCount } from './read-count';

@Component({
  selector: 'app-book-list',
  imports: [ReadCount, RouterLink],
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
    <button type="button" (click)="library.add('Dune', 'Frank Herbert')">Add Dune</button>
  `,
  styles: 'li { margin-block: 12px; } button { font: inherit; min-height: 44px; }',
})
export class BookList {
  protected readonly library = inject(Library);
}
