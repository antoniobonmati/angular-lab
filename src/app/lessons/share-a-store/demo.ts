// A shop with two child routes. CartStore is provided on the parent route, or on each child.
import { Component, inject, Service, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Routes } from '@angular/router';

/** Numbers the stores, so the pages can tell them apart. One for each run of the demo. */
@Service({ autoProvided: false })
export class StoreLog {
  made = 0;
}

@Service({ autoProvided: false })
export class CartStore {
  readonly id = ++inject(StoreLog).made;
  readonly books = signal(0);

  add(): void {
    this.books.update((books) => books + 1);
  }
}

const PAGE = `
  :host {
    display: grid;
    justify-items: start;
    gap: 8px;
    padding: 14px;
    border: 2px solid var(--line);
    border-radius: 14px;
  }
`;

@Component({
  selector: 'app-books-page',
  host: { 'data-page': '' },
  template: `
    <p><b>Books</b> page, with CartStore #{{ cart.id }}</p>
    <p>{{ cart.books() }} in the cart</p>
    <button type="button" class="btn" (click)="cart.add()">Add a book</button>
  `,
  styles: PAGE,
})
export class BooksPage {
  protected readonly cart = inject(CartStore);
}

@Component({
  selector: 'app-cart-page',
  host: { 'data-page': '' },
  template: `
    <p><b>Cart</b> page, with CartStore #{{ cart.id }}</p>
    <p>{{ cart.books() }} in this cart</p>
  `,
  styles: PAGE,
})
export class CartPage {
  protected readonly cart = inject(CartStore);
}

@Component({
  selector: 'app-demo-shop',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  host: { 'data-demo': '' },
  template: `
    <nav aria-label="Demo shop">
      <a routerLink="/shop/books" routerLinkActive="active">Books</a>
      <a routerLink="/shop/cart" routerLinkActive="active">Cart</a>
    </nav>
    <router-outlet />
  `,
  styleUrl: '../../lesson/demo-router/demo-shell.css',
})
export class DemoShop {}

export function shopRoutes(onChildren: boolean): Routes {
  const providers = [CartStore];
  const own = onChildren ? { providers } : {};
  return [
    {
      path: 'shop',
      ...(!onChildren && { providers }),
      children: [
        { path: 'books', component: BooksPage, ...own },
        { path: 'cart', component: CartPage, ...own },
      ],
    },
  ];
}
