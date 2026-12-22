// The three parts of the demo page. Each one calls inject(CartStore) and shows what it got.
import { Component, inject, input } from '@angular/core';
import { CartStore } from './cart-store';

@Component({
  selector: 'app-demo-header',
  templateUrl: './cart-user.html',
  styleUrl: './cart-user.css',
})
export class DemoHeader {
  readonly name = input.required<string>();
  readonly cart = inject(CartStore);
}

@Component({
  selector: 'app-cart-panel',
  templateUrl: './cart-user.html',
  styleUrl: './cart-user.css',
})
export class CartPanel {
  readonly name = input.required<string>();
  readonly cart = inject(CartStore);
}

/** The same panel with its own provider: each one gets a private store. */
@Component({
  selector: 'app-cart-panel-own',
  providers: [CartStore],
  templateUrl: './cart-user.html',
  styleUrl: './cart-user.css',
})
export class CartPanelWithOwnStore {
  readonly name = input.required<string>();
  readonly cart = inject(CartStore);
}
