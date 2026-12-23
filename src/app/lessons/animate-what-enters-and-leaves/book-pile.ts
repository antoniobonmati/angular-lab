// The demo's list of books. A new row fades in; with `leaves`, a removed one fades out too.
import { Component, computed, input, signal } from '@angular/core';

const BOOKS = ['Frankenstein', 'Dracula', 'Emma'];

@Component({
  selector: 'app-book-pile',
  template: `
    <ul>
      @for (book of books(); track book) {
        <li animate.enter="entering" [animate.leave]="leaveClass()">
          <span>{{ book }}</span>
          <button
            type="button"
            class="btn"
            [attr.aria-label]="'Remove ' + book"
            (click)="remove(book)"
          >
            Remove
          </button>
        </li>
      }
    </ul>
    <button type="button" class="btn add" [disabled]="!removed().length" (click)="add()">
      Put a book back
    </button>
    <p>
      Books in the list: <output>{{ books().length }}</output>
    </p>
  `,
  styles: `
    :host {
      display: grid;
      justify-items: start;
      gap: 12px;
    }

    ul {
      display: grid;
      justify-self: stretch;
    }

    li {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 6px 0;
      border-bottom: 2px solid var(--line);
    }

    .entering {
      animation: appear 0.4s ease;
    }

    .leaving {
      animation: appear 0.4s ease reverse forwards;
    }

    @keyframes appear {
      from {
        opacity: 0;
        translate: -24px 0;
      }
    }
  `,
})
export class BookPile {
  readonly leaves = input(false);
  protected readonly books = signal(BOOKS);
  protected readonly removed = computed(() => BOOKS.filter((book) => !this.books().includes(book)));
  protected readonly leaveClass = computed(() => (this.leaves() ? 'leaving' : ''));

  protected remove(book: string): void {
    this.books.update((books) => books.filter((other) => other !== book));
  }

  protected add(): void {
    this.books.update((books) => [...books, this.removed()[0]]);
  }
}
