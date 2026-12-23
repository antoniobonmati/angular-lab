// The demo's shelf of three books, with columns of its own choosing or three fixed ones.
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-shelf',
  template: `
    <ul [class.flexible]="flexible()">
      @for (book of books; track book.title) {
        <li>
          <b>{{ book.title }}</b>
          <span>{{ book.author }}</span>
        </li>
      }
    </ul>
  `,
  styles: `
    /* What does not fit scrolls here, not the whole page. */
    :host {
      display: block;
      overflow-x: auto;
    }

    ul {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    ul.flexible {
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
    }

    li {
      display: grid;
      align-content: start;
      padding: 12px;
      border: 2px solid var(--line);
      border-radius: 10px;
    }

    span {
      color: var(--soft);
    }
  `,
})
export class Shelf {
  readonly flexible = input(false);
  protected readonly books = [
    { title: 'Frankenstein', author: 'Mary Shelley' },
    { title: 'Persuasion', author: 'Jane Austen' },
    { title: 'Middlemarch', author: 'George Eliot' },
  ];
}
