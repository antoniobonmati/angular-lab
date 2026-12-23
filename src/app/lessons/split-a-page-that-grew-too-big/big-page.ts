import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-big-page',
  template: `
    <p>To buy: {{ items().length }}</p>
    @for (item of items(); track item) {
      <button (click)="bought(item)" type="button" class="btn">Bought {{ item }}</button>
    }
  `,
})
export class BigPage {
  readonly items = signal(['Bread', 'Milk', 'Eggs']);

  bought(item: string) {
    this.items.update((items) => items.filter((other) => other !== item));
  }
}
