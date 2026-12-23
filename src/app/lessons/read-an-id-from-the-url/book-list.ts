import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-book-list',
  imports: [RouterLink],
  template: `
    <p><b>Books</b></p>
    <nav aria-label="Demo books">
      <a routerLink="/books/1">Book 1</a>
      <a routerLink="/books/2">Book 2</a>
    </nav>
  `,
  styleUrl: '../../lesson/demo-router/demo-shell.css',
})
export class BookList {}
