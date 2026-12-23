import { Component, computed, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BOOKS } from './books';

@Component({
  selector: 'app-book-page',
  imports: [RouterLink],
  template: `
    @if (book(); as book) {
      <h1>{{ book.title }}</h1>
    } @else {
      <h1>No book {{ id() }}.</h1>
    }
    <a routerLink="/">All books</a>
  `,
})
export class BookPage {
  readonly id = input.required({ transform: numberAttribute });
  protected readonly book = computed(() => BOOKS.find((book) => book.id === this.id()));
}
