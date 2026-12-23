import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-fruits',
  template: `
    <ul>
      @for (fruit of fruits(); track fruit.id) {
        <li>{{ fruit.name }}</li>
      } @empty {
        <li>No fruit.</li>
      }
    </ul>
  `,
})
export class Fruits {
  readonly fruits = signal([
    { id: 1, name: 'Apple' },
    { id: 2, name: 'Banana' },
    { id: 3, name: 'Cherry' },
  ]);

  addMango() {
    this.fruits.set([{ id: 4, name: 'Mango' }, ...this.fruits()]);
  }
}
