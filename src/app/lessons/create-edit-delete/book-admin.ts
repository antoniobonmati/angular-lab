// The demo's list of books, which can be added to, renamed and deleted from.
import { HttpClient, httpResource } from '@angular/common/http';
import { Component, input, signal } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { Book, DemoBooks } from '../../demo-api/demo-api';
import { ownServer } from './own-server';

@Component({
  selector: 'app-book-admin',
  template: `
    <form (submit)="$event.preventDefault(); add(title.value)">
      <label for="new-book">Title</label>
      <input #title id="new-book" autocomplete="off" value="Persuasion" />
      <button type="submit" class="btn">Add book</button>
    </form>
    <ul>
      @for (book of books.value(); track book.id) {
        <li>
          @if (editing() === book.id) {
            <input #rename [value]="book.title" [attr.aria-label]="'New title for ' + book.title" />
            <button type="button" class="small save" (click)="save(book, rename.value)">
              Save
            </button>
          } @else {
            <span>{{ book.title }}</span>
            <button
              type="button"
              class="small"
              [attr.aria-label]="'Rename ' + book.title"
              (click)="editing.set(book.id)"
            >
              Rename
            </button>
            <button
              type="button"
              class="small"
              [attr.aria-label]="'Delete ' + book.title"
              (click)="remove(book)"
            >
              Delete
            </button>
          }
        </li>
      }
    </ul>
    <p>
      Books on the server: <output>{{ onServer() }}</output>
    </p>
    <p class="error" role="alert">{{ error() }}</p>
  `,
  styleUrls: ['../when-should-the-error-appear/demo-form.css', './demo-list.css'],
})
export class BookAdmin {
  readonly reloads = input(false);
  /** The writes sent so far. */
  readonly requests: Promise<void>[] = [];

  private readonly server = ownServer();
  private readonly http = this.server.get(HttpClient);
  protected readonly books = httpResource<Book[]>(() => '/api/books', {
    defaultValue: [],
    injector: this.server,
  });
  protected readonly onServer = signal(4);
  protected readonly editing = signal<number | null>(null);
  protected readonly error = signal('');

  protected add(title: string): void {
    this.write(this.http.post('/api/books', { title, author: 'Unknown', read: false }));
  }

  protected save(book: Book, title: string): void {
    this.editing.set(null);
    this.write(this.http.put(`/api/books/${book.id}`, { ...book, title }));
  }

  protected remove(book: Book): void {
    this.write(this.http.delete(`/api/books/${book.id}`));
  }

  private write(request: Observable<unknown>): void {
    this.error.set('');
    this.requests.push(
      firstValueFrom(request).then(
        () => {
          // Asks the demo's server directly, for the sentence under the list.
          const all = this.server
            .get(DemoBooks)
            .answer('GET', new URL('http://demo/api/books'), null);
          this.onServer.set((all.body as Book[]).length);
          if (this.reloads()) this.books.reload();
        },
        () => this.error.set('That did not work. Nothing was changed.'),
      ),
    );
  }
}
