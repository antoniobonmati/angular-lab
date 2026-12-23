import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-delivery',
  template: `
    <button type="button" (click)="order()">Order</button>
    <p>{{ status() }}</p>
  `,
})
export class Delivery {
  protected readonly status = signal('Nothing ordered');

  protected order(): void {
    this.status.set('On its way');
    setTimeout(() => this.status.set('Delivered'), 1000);
  }
}
