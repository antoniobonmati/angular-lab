// The demo's books, each with a "Read" button that saves to a demo API of its own.
import { HttpClient, httpResource } from '@angular/common/http';
import { Component, input, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Book } from '../../demo-api/demo-api';
import { ownServer } from '../create-edit-delete/own-server';

@Component({
  selector: 'app-reading-list',
  template: `
    <ul>
      @for (book of books.value(); track book.id) {
        <li>
          <span>{{ book.title }}</span>
          <button
            type="button"
            class="small"
            [attr.aria-label]="'Read: ' + book.title"
            [attr.aria-pressed]="book.read"
            (click)="toggle(book)"
          >
            {{ book.read ? '✓ Read' : 'Read' }}
          </button>
        </li>
      }
    </ul>
    <p role="status">{{ saving().size ? 'Saving…' : '' }}</p>
    <p class="error" role="alert">{{ error() }}</p>
  `,
  styleUrls: [
    '../when-should-the-error-appear/demo-form.css',
    '../create-edit-delete/demo-list.css',
  ],
})
export class ReadingList {
  readonly optimistic = input(false);
  readonly failing = input(false);
  /** The writes sent so far. */
  readonly requests: Promise<void>[] = [];

  private readonly server = ownServer();
  private readonly http = this.server.get(HttpClient);
  protected readonly books = httpResource<Book[]>(() => '/api/books', {
    defaultValue: [],
    injector: this.server,
  });
  /** The ids of the books whose change is on its way. */
  protected readonly saving = signal<ReadonlySet<number>>(new Set());
  protected readonly error = signal('');

  protected toggle(book: Book): void {
    if (!this.saving().has(book.id)) this.requests.push(this.save(book));
  }

  private async save(book: Book): Promise<void> {
    const changed = { ...book, read: !book.read };
    const trouble = this.failing() ? '&error=500' : '';
    const url = `/api/books/${book.id}?delay=1000${trouble}`;
    this.error.set('');
    this.saving.update((saving) => new Set([...saving, book.id]));
    if (this.optimistic()) this.replace(changed);
    try {
      this.replace(await firstValueFrom(this.http.put<Book>(url, changed)));
    } catch {
      this.replace(book);
      this.error.set(`“${book.title}” was not saved.`);
    }
    this.saving.update((saving) => new Set([...saving].filter((id) => id !== book.id)));
  }

  private replace(book: Book): void {
    this.books.value.update((books) => books.map((other) => (other.id === book.id ? book : other)));
  }
}
