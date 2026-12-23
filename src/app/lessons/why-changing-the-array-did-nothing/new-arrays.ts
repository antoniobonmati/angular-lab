import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-new-arrays',
  template: '<p>{{ fruits().join(", ") }}</p>',
})
export class NewArrays {
  readonly fruits = signal(['Apple', 'Banana']);

  add(name: string) {
    this.fruits.update((fruits) => [...fruits, name]);
  }

  remove(name: string) {
    this.fruits.update((fruits) => fruits.filter((fruit) => fruit !== name));
  }
}
