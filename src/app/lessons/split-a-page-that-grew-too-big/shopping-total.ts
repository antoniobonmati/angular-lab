import { Component, input } from '@angular/core';

@Component({
  selector: 'app-shopping-total',
  template: '<p>To buy: {{ count() }}</p>',
})
export class ShoppingTotal {
  readonly count = input.required<number>();
}
