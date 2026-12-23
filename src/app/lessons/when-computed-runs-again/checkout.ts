import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-checkout',
  template: `
    <p>Total: {{ total() }}</p>
    <p>{{ banner() }}</p>
    <button type="button" (click)="add()">Add 10</button>
  `,
})
export class Checkout {
  readonly total = signal(0);
  readonly free = computed(() => this.total() >= 30);
  readonly banner = computed(() => {
    console.log('banner ran');
    return this.free() ? 'Free delivery' : 'Delivery costs 5';
  });

  add(): void {
    this.total.update((total) => total + 10);
  }
}
