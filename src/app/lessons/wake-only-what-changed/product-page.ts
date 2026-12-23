import { Component } from '@angular/core';
import { Reviews } from './reviews';

@Component({
  selector: 'app-product-page',
  imports: [Reviews],
  template: `
    <h1>Green tea</h1>
    @defer (hydrate on interaction) {
      <app-reviews />
    }
  `,
})
export class ProductPage {}
