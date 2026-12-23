import { Component, inject } from '@angular/core';
import { Basket } from './basket';

@Component({
  selector: 'app-basket-count',
  template: '<p>In the basket: {{ basket.count() }}</p>',
})
export class BasketCount {
  protected readonly basket = inject(Basket);
}
