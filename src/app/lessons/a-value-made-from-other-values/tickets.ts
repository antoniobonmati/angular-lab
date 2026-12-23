import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-tickets',
  template: `
    <button (click)="addTicket()" type="button" class="btn">One more ticket</button>
    <p>Tickets: {{ tickets() }}, at {{ price }} euros each</p>
    <p>Plain field: {{ plainTotal }} euros</p>
    <p>computed(): {{ total() }} euros</p>
  `,
})
export class Tickets {
  readonly price = 5;
  readonly tickets = signal(2);
  readonly plainTotal = this.tickets() * this.price;
  readonly total = computed(() => this.tickets() * this.price);

  addTicket() {
    this.tickets.update((tickets) => tickets + 1);
  }
}
