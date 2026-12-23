// The component under test, and a copy of it whose button has lost its (click).
import { Component, signal } from '@angular/core';

const STYLES = `
  :host {
    display: grid;
    justify-items: start;
    gap: 8px;
  }
`;

@Component({
  selector: 'app-basket',
  template: `
    <button type="button" class="btn" (click)="add()">Add to basket</button>
    <p>In your basket: {{ count() }}</p>
  `,
  styles: STYLES,
})
export class Basket {
  readonly count = signal(0);

  add(): void {
    this.count.update((count) => count + 1);
  }
}

@Component({
  selector: 'app-broken-basket',
  template: `
    <button type="button" class="btn">Add to basket</button>
    <p>In your basket: {{ count() }}</p>
  `,
  styles: STYLES,
})
export class BrokenBasket extends Basket {}
