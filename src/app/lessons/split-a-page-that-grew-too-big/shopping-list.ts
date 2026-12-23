import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-shopping-list',
  template: `
    @for (item of items(); track item) {
      <button (click)="bought.emit(item)" type="button" class="btn">Bought {{ item }}</button>
    }
  `,
  styles: ':host { display: flex; flex-wrap: wrap; gap: 8px; }',
})
export class ShoppingList {
  readonly items = input.required<string[]>();
  readonly bought = output<string>();
}
