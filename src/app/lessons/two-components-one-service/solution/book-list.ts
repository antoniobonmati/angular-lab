import { Component, inject } from '@angular/core';
import { Favourites } from './favourites';

@Component({
  selector: 'app-book-list',
  template: `
    <ul>
      @for (book of favourites.books(); track $index) {
        <li>{{ book }}</li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
  `,
})
export class BookList {
  protected readonly favourites = inject(Favourites);
}
