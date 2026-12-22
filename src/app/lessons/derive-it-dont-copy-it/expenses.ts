import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-expenses',
  template: `
    <ul>
      @for (expense of expenses(); track expense.id) {
        <li>
          {{ expense.name }}: {{ expense.price }}
          <button type="button" (click)="remove(expense.id)">Remove</button>
        </li>
      }
    </ul>
    <button type="button" class="add" (click)="addCoffee()">Add a coffee</button>
    <p>{{ expenses().length }} expenses, total {{ total() }}</p>
  `,
})
export class Expenses {
  private lastId = 2;
  readonly expenses = signal([
    { id: 1, name: 'Train', price: 12 },
    { id: 2, name: 'Lunch', price: 9 },
  ]);
  readonly total = computed(() => this.expenses().reduce((sum, { price }) => sum + price, 0));

  addCoffee(): void {
    const coffee = { id: ++this.lastId, name: 'Coffee', price: 3 };
    this.expenses.update((expenses) => [...expenses, coffee]);
  }

  remove(id: number): void {
    this.expenses.update((expenses) => expenses.filter((expense) => expense.id !== id));
  }
}
