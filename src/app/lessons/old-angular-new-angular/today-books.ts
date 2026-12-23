import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { BookServer } from './old-books';

@Component({
  selector: 'app-today-books',
  template: `
    @if (shop()) {
      <p>{{ shop() }}</p>
    }
    <ul>
      @for (book of books(); track book) {
        <li class="book">{{ book }}</li>
      }
    </ul>
    <button type="button" class="btn" (click)="likes.set(likes() + 1)">Like ({{ likes() }})</button>
  `,
})
export class TodayBooks implements OnInit {
  private readonly server = inject(BookServer);

  readonly shop = input('');
  readonly loaded = output();
  protected readonly books = signal<readonly string[]>([]);
  protected readonly likes = signal(0);

  ngOnInit(): void {
    this.server.load((books) => {
      this.books.set(books);
      this.loaded.emit();
    });
  }
}
