import { Component, inject } from '@angular/core';
import { Basket } from './basket';

@Component({
  selector: 'app-shop',
  template: `
    <button (click)="basket.add('Apple')" type="button" class="btn">Add an apple</button>
    <button (click)="basket.add('Pear')" type="button" class="btn">Add a pear</button>
  `,
})
export class Shop {
  protected readonly basket = inject(Basket);
}
