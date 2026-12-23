// The demo's shop: a list, a page for each book, and a cart. One copy of the list links to an
// address that does not exist.
import { Component, computed, inject, input, Service, signal, Type } from '@angular/core';
import { RouterLink, RouterOutlet, Routes } from '@angular/router';

const BOOKS = [
  { id: 1, title: 'Dune' },
  { id: 2, title: 'Emma' },
];

@Service()
export class ShopCart {
  readonly count = signal(0);
}

@Component({
  selector: 'app-book-list',
  imports: [RouterLink],
  template: `
    <p class="page">Books</p>
    <ul>
      @for (book of books; track book.id) {
        <li>
          <a [routerLink]="['/books', book.id]">{{ book.title }}</a>
        </li>
      }
    </ul>
  `,
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
export class BookList {
  protected readonly books = BOOKS;
}

@Component({
  selector: 'app-broken-book-list',
  imports: [RouterLink],
  template: `
    <p class="page">Books</p>
    <ul>
      @for (book of books; track book.id) {
        <li>
          <a [routerLink]="['/book', book.id]">{{ book.title }}</a>
        </li>
      }
    </ul>
  `,
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
export class BrokenBookList {
  protected readonly books = BOOKS;
}

@Component({
  selector: 'app-book-page',
  imports: [RouterLink],
  template: `
    <p class="page">{{ title() }}</p>
    <button type="button" class="btn" (click)="cart.count.set(cart.count() + 1)">
      Add to cart
    </button>
    <p>In your cart: {{ cart.count() }}</p>
    <a routerLink="/">All books</a>
  `,
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
export class BookPage {
  readonly id = input.required<string>();
  protected readonly cart = inject(ShopCart);
  protected readonly title = computed(
    () => BOOKS.find((book) => String(book.id) === this.id())?.title,
  );
}

@Component({
  selector: 'app-no-such-page',
  template: '<p class="page">There is no page here.</p>',
})
class NoSuchPage {}

@Component({
  selector: 'app-shop',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class Shop {}

const pages = (list: Type<unknown>): Routes => [
  { path: '', component: list },
  { path: 'books/:id', component: BookPage },
  { path: '**', component: NoSuchPage },
];

export const shopRoutes = pages(BookList);
export const brokenShopRoutes = pages(BrokenBookList);
