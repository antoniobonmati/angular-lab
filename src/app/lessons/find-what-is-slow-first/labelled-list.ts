import { Component, computed, signal } from '@angular/core';

const DRINKS = [
  { name: 'Tea', price: 2 },
  { name: 'Coffee', price: 3 },
  { name: 'Juice', price: 4 },
];

function label(drink: (typeof DRINKS)[number]): string {
  console.count('label');
  return `${drink.name}: ${drink.price} €`;
}

@Component({
  selector: 'app-labelled-list',
  template: `
    <ul>
      @for (row of rows(); track row) {
        <li [attr.aria-current]="row === selected()">{{ row }}</li>
      }
    </ul>
    <button type="button" (click)="selectNext()">Select the next one</button>
  `,
  styles: '[aria-current="true"] { font-weight: bold; }',
})
export class LabelledList {
  private readonly drinks = signal(DRINKS);
  private readonly index = signal(0);
  // Built once for each list, not once for each render.
  protected readonly rows = computed(() => this.drinks().map(label));
  protected readonly selected = computed(() => this.rows()[this.index()]);

  protected selectNext(): void {
    this.index.update((index) => (index + 1) % this.rows().length);
  }
}
