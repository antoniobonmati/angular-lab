import { Component, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-numbered-book-page',
  imports: [RouterLink],
  template: `
    <p>This is book {{ id() }}.</p>
    <p class="next">The next one is book {{ id() + 1 }}.</p>
    <p><a routerLink="/">All books</a></p>
  `,
  styleUrl: '../../lesson/demo-router/demo-shell.css',
})
export class BookPage {
  readonly id = input.required({ transform: numberAttribute });
}
