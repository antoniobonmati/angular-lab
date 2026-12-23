// The demo's search box, which sends a request to a demo API of its own.
import { httpResource } from '@angular/common/http';
import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { Book } from '../../demo-api/demo-api';
import { ownServer } from '../create-edit-delete/own-server';

@Component({
  selector: 'app-book-finder',
  template: `
    <div class="field">
      <label for="book-find">Search books</label>
      <input
        #box
        id="book-find"
        type="search"
        autocomplete="off"
        (input)="words.set(box.value.trim())"
      />
    </div>
    <p role="status">
      @if (!words()) {
        Type to search.
      } @else if (books.isLoading()) {
        Searching…
      } @else if (!books.error()) {
        {{ results().length ? results().length + ' found.' : 'No book matches “' + words() + '”.' }}
      }
    </p>
    @if (books.error()) {
      <p class="error" role="alert">
        The search failed.
        <button type="button" class="btn" (click)="books.reload()">Try again</button>
      </p>
    }
    <ul>
      @for (book of results(); track book.id) {
        <li>{{ book.title }}, {{ book.author }}</li>
      }
    </ul>
  `,
  styleUrls: ['../when-should-the-error-appear/demo-form.css', './demo-results.css'],
})
export class BookFinder {
  readonly keeps = input(false);

  protected readonly words = signal('');
  private readonly server = ownServer();
  protected readonly books = httpResource<Book[]>(
    () => {
      const q = this.words();
      if (!q) return undefined;
      // The demo API answers after 700 ms, and fails for the word "fail".
      const url = q === 'fail' ? '/api/books?delay=700&error=500' : '/api/books?delay=700';
      return { url, params: { q } };
    },
    { injector: this.server },
  );
  /** What the server has found for the words as they are now. */
  private readonly found = computed(() => (this.books.hasValue() ? this.books.value() : []));
  /** The same, except that the last results stay while the next ones are on their way. */
  private readonly latest = linkedSignal<{ loading: boolean; found: Book[] }, Book[]>({
    source: () => ({ loading: this.books.status() === 'loading', found: this.found() }),
    computation: ({ loading, found }, previous) => (loading ? (previous?.value ?? []) : found),
  });
  protected readonly results = computed(() => (this.keeps() ? this.latest() : this.found()));
}
