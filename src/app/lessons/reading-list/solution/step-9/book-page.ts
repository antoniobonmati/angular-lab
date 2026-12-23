import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Library } from './library';
import { ReadBox } from './read-box';

@Component({
  selector: 'app-book-page',
  imports: [ReadBox, RouterLink],
  template: `
    @if (book(); as book) {
      <h3>{{ book.title }}</h3>
      <p>by {{ book.author }}</p>
      <app-read-box
        [bookTitle]="book.title"
        [read]="library.isRead(book.id)"
        (toggled)="library.toggleRead(book.id)"
      />
    } @else if (library.file.isLoading()) {
      <p role="status">Loading…</p>
    } @else if (library.file.error()) {
      <p role="status">Could not load the books.</p>
    } @else {
      <p>There is no such book.</p>
    }
    <p><a routerLink="/">All books</a></p>
  `,
})
export class BookPage {
  readonly id = input.required({ transform: numberAttribute });
  protected readonly library = inject(Library);
  protected readonly book = computed(() =>
    this.library.books().find((book) => book.id === this.id()),
  );
}
