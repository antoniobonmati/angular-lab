// The demo's library, with a Books page that loads its own books and one that is handed them.
import {
  HttpClient,
  httpResource,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { Component, inject, input } from '@angular/core';
import { ResolveFn, Router, RouterLink, RouterOutlet, Routes } from '@angular/router';
import { Book, demoApi } from '../../demo-api/demo-api';

/** The demo API answers after 800 ms. */
const BOOKS_URL = '/api/books?delay=800';

export const LIBRARY_PROVIDERS = [provideHttpClient(withInterceptors([demoApi]))];

@Component({
  selector: 'app-library-shell',
  imports: [RouterLink, RouterOutlet],
  template: `
    <nav class="choices" aria-label="Demo pages">
      <button type="button" class="btn choice" data-go="home" routerLink="/">Home</button>
      <button type="button" class="btn choice" data-go="books" routerLink="/books">Books</button>
    </nav>
    @if (router.currentNavigation()) {
      <p role="status">Opening the page…</p>
    }
    <router-outlet />
  `,
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
class LibraryShell {
  protected readonly router = inject(Router);
}

@Component({
  selector: 'app-library-home',
  template: '<p class="page">The start page. Press Books.</p>',
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
class Home {}

@Component({
  selector: 'app-books-that-load',
  template: `
    <p class="page">
      @if (books.isLoading()) {
        Loading books…
      } @else {
        Books
      }
    </p>
    <ul class="books">
      @for (book of books.value(); track book.id) {
        <li>{{ book.title }}</li>
      }
    </ul>
  `,
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
class BooksThatLoad {
  protected readonly books = httpResource<Book[]>(() => BOOKS_URL, { defaultValue: [] });
}

@Component({
  selector: 'app-books-when-ready',
  template: `
    <p class="page">Books</p>
    <ul class="books">
      @for (book of books(); track book.id) {
        <li>{{ book.title }}</li>
      }
    </ul>
  `,
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
class BooksWhenReady {
  readonly books = input.required<Book[]>();
}

const booksResolver: ResolveFn<Book[]> = () => inject(HttpClient).get<Book[]>(BOOKS_URL);

const library = (books: Routes[number]): Routes => [
  { path: '', component: LibraryShell, children: [{ path: '', component: Home }, books] },
];

export const PAGE_LOADS_ROUTES = library({ path: 'books', component: BooksThatLoad });

export const RESOLVED_ROUTES = library({
  path: 'books',
  component: BooksWhenReady,
  resolve: { books: booksResolver },
});
