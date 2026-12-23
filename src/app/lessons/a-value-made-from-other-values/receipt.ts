import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-receipt',
  template: '<p>{{ label() }}</p>',
})
export class Receipt {
  readonly tickets = signal(2);
  readonly total = computed(() => this.tickets() * 5);
  readonly label = computed(() => `Pay ${this.total()} euros`);
}
