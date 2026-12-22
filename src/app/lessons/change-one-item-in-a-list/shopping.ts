import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-shopping',
  template: `
    <ul>
      @for (item of items(); track item.id) {
        <li>
          <span>{{ item.name }}: {{ item.quantity }}</span>
          <button
            type="button"
            [attr.aria-label]="'One more: ' + item.name"
            (click)="more(item.id)"
          >
            +
          </button>
        </li>
      }
    </ul>
    <p>Total: {{ total() }}</p>
  `,
})
export class Shopping {
  readonly items = signal([
    { id: 1, name: 'Eggs', quantity: 1 },
    { id: 2, name: 'Rice', quantity: 1 },
  ]);
  readonly total = computed(() => this.items().reduce((sum, { quantity }) => sum + quantity, 0));

  more(id: number): void {
    this.items.update((items) =>
      items.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item)),
    );
  }
}
