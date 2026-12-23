import { Component, inject } from '@angular/core';
import { CartStore } from '../shared/cart-store';

@Component({
  selector: 'app-cart-page',
  template: `<p>Books in your cart: {{ cart.bookIds().length }}</p>`,
})
export class CartPage {
  protected readonly cart = inject(CartStore);
}
