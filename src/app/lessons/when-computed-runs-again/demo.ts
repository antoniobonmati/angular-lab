// Two carts with real computed() signals. Each function counts its own runs.
import { Component, computed, signal } from '@angular/core';

const BUTTONS = `
  <button type="button" class="btn add" (click)="add()">Add 1</button>
  <button type="button" class="btn less" (click)="takeOff()">Take 20 off</button>
`;

/** The total every cart starts with. Delivery is free from 30. */
abstract class Cart {
  readonly total = signal(40);
  readonly runs = { free: 0, message: 0 };

  add(): void {
    this.total.update((total) => total + 1);
  }

  takeOff(): void {
    this.total.update((total) => total - 20);
  }
}

const VIEW = `
  <p class="total">Total: {{ total() }}. {{ message() }}.</p>
  <p class="runs">Runs so far: free {{ runs.free }}, message {{ runs.message }}.</p>
  ${BUTTONS}
`;

/** free() answers true or false. */
@Component({ selector: 'app-cart-boolean', template: VIEW, styleUrl: './cart.css' })
export class CartWithBoolean extends Cart {
  readonly free = computed(() => {
    this.runs.free++;
    return this.total() >= 30;
  });

  readonly message = computed(() => {
    this.runs.message++;
    return this.free() ? 'Free delivery' : 'Delivery costs 5';
  });
}

/** free() answers with an object, a new one on every run. */
@Component({ selector: 'app-cart-object', template: VIEW, styleUrl: './cart.css' })
export class CartWithObject extends Cart {
  readonly free = computed(() => {
    this.runs.free++;
    return { yes: this.total() >= 30 };
  });

  readonly message = computed(() => {
    this.runs.message++;
    return this.free().yes ? 'Free delivery' : 'Delivery costs 5';
  });
}
