import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-basket',
  template: `
    <ul>
      @for (fruit of fruits(); track $index) {
        <li>{{ fruit }}</li>
      }
    </ul>
    <button (click)="addPlum()" type="button" class="btn">Add a plum</button>
  `,
})
export class Basket {
  readonly fruits = signal(['Apple', 'Banana']);

  addPear() {
    const fruits = this.fruits();
    fruits.push('Pear');
    this.fruits.set(fruits);
  }

  addPlum() {
    this.fruits.set([...this.fruits(), 'Plum']);
  }
}
