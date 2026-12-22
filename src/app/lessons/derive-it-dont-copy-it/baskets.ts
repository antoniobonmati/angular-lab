// The demo's basket, with the count copied and with it computed.
import { Component, computed, signal } from '@angular/core';

const START = ['Tea', 'Bread', 'Apples'];
const VIEW = `
  <p>Header: <output>{{ count() }}</output> in basket</p>
  <ul>
    @for (item of items(); track $index) {
      <li>
        <span>{{ item }}</span>
        <button
          type="button"
          class="btn"
          [attr.aria-label]="'Remove ' + item"
          (click)="remove($index)"
        >
          Remove
        </button>
      </li>
    }
  </ul>
  <button type="button" class="btn add" (click)="add()">Add milk</button>
`;

@Component({
  selector: 'app-basket-copied',
  template: VIEW,
  styleUrl: './baskets.css',
})
export class BasketWithCopy {
  readonly items = signal(START);
  readonly count = signal(START.length);

  add(): void {
    this.items.update((items) => [...items, 'Milk']);
    this.count.update((count) => count + 1);
  }

  remove(index: number): void {
    this.items.update((items) => items.filter((_, i) => i !== index));
  }
}

@Component({
  selector: 'app-basket-computed',
  template: VIEW,
  styleUrl: './baskets.css',
})
export class BasketWithComputed {
  readonly items = signal(START);
  readonly count = computed(() => this.items().length);

  add(): void {
    this.items.update((items) => [...items, 'Milk']);
  }

  remove(index: number): void {
    this.items.update((items) => items.filter((_, i) => i !== index));
  }
}
