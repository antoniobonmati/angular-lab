import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';

interface Book {
  readonly id: number;
  readonly title: string;
  readonly author: string;
}

@Component({
  selector: 'app-books-by-author',
  template: `
    <button type="button" class="btn" (click)="author.set('austen')">Only Jane Austen</button>
    <button type="button" class="btn" (click)="author.set('')">All books</button>
    <ul>
      @for (book of books.value(); track book.id) {
        <li>{{ book.title }} by {{ book.author }}</li>
      }
    </ul>
  `,
  styleUrl: '../load-a-list/data.css',
})
export class BooksByAuthor {
  protected readonly author = signal('');
  protected readonly books = httpResource<Book[]>(() => `/api/books?delay=500&q=${this.author()}`, {
    defaultValue: [],
  });
}
