import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

@Service()
export class BookList {
  private readonly http = inject(HttpClient);
  readonly titles = signal<readonly string[]>([]);
  readonly error = signal('');

  load(): void {
    this.error.set('');
    this.http.get<{ title: string }[]>('/api/books').subscribe({
      next: (books) => this.titles.set(books.map((book) => book.title)),
      error: () => this.error.set('The books did not load. Try again.'),
    });
  }
}
