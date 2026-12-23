import { Component, signal } from '@angular/core';
import { ShoppingList } from './shopping-list';
import { ShoppingTotal } from './shopping-total';

@Component({
  selector: 'app-shopping-page',
  imports: [ShoppingList, ShoppingTotal],
  template: `
    <app-shopping-total [count]="items().length" />
    <app-shopping-list [items]="items()" (bought)="bought($event)" />
  `,
})
export class ShoppingPage {
  readonly items = signal(['Bread', 'Milk', 'Eggs']);

  bought(item: string) {
    this.items.update((items) => items.filter((other) => other !== item));
  }
}
