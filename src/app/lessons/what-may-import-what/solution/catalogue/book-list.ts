import { Component, inject } from '@angular/core';
import { CartStore } from '../shared/cart-store';

@Component({
  selector: 'app-book-list',
  template: `<button type="button" (click)="cart.add('emma')">Add Emma</button>`,
})
export class BookList {
  protected readonly cart = inject(CartStore);
}
