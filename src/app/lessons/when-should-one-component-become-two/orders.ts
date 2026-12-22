// The demo's orders page, before and after the split.
import { Component, input, signal } from '@angular/core';

interface Order {
  readonly id: number;
  readonly details: string;
}

const ORDERS: readonly Order[] = [
  { id: 1041, details: 'Two books, for Ana.' },
  { id: 1042, details: 'A desk lamp, for Ben.' },
  { id: 1043, details: 'Coffee beans, for Caz.' },
];

@Component({
  selector: 'app-orders-together',
  template: `
    <ul>
      @for (order of orders; track order.id) {
        <li>
          <b>Order {{ order.id }}</b>
          <button
            type="button"
            class="btn"
            [attr.aria-expanded]="open()"
            [attr.aria-label]="'Details of order ' + order.id"
            (click)="open.set(!open())"
          >
            Details
          </button>
          @if (open()) {
            <p class="details">{{ order.details }}</p>
          }
        </li>
      }
    </ul>
  `,
  styleUrl: './orders.css',
})
export class OrdersTogether {
  readonly orders = ORDERS;
  readonly open = signal(false);
}

@Component({
  selector: 'app-order-row',
  template: `
    <b>Order {{ order().id }}</b>
    <button
      type="button"
      class="btn"
      [attr.aria-expanded]="open()"
      [attr.aria-label]="'Details of order ' + order().id"
      (click)="open.set(!open())"
    >
      Details
    </button>
    @if (open()) {
      <p class="details">{{ order().details }}</p>
    }
  `,
  styleUrl: './orders.css',
})
export class OrderRow {
  readonly order = input.required<Order>();
  readonly open = signal(false);
}

@Component({
  selector: 'app-orders-in-rows',
  imports: [OrderRow],
  template: `
    <ul>
      @for (order of orders; track order.id) {
        <li><app-order-row [order]="order" /></li>
      }
    </ul>
  `,
  styleUrl: './orders.css',
})
export class OrdersInRows {
  readonly orders = ORDERS;
}
