import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-shop-layout',
  imports: [RouterLink, RouterOutlet],
  template: `
    <nav aria-label="Shop">
      <a routerLink="products">Products</a>
      <a routerLink="about">About</a>
      <label>Find <input type="search" /></label>
    </nav>
    <router-outlet />
  `,
})
export class ShopLayout {}

@Component({
  selector: 'app-products-page',
  template: '<h2>Products</h2>',
})
export class ProductsPage {}

@Component({
  selector: 'app-about-page',
  template: '<h2>About</h2>',
})
export class AboutPage {}
