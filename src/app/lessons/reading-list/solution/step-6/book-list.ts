import { Component, inject } from '@angular/core';
import { Library } from './library';
import { ReadBox } from './read-box';
import { ReadCount } from './read-count';

@Component({
  selector: 'app-book-list',
  imports: [ReadBox, ReadCount],
  template: `
    <h3>Reading list</h3>
    <app-read-count />
    <ul>
      @for (book of library.books(); track book.id) {
        <li>
          <b>{{ book.title }}</b> by {{ book.author }}
          <app-read-box
            [bookTitle]="book.title"
            [read]="library.isRead(book.id)"
            (toggled)="library.toggleRead(book.id)"
          />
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
