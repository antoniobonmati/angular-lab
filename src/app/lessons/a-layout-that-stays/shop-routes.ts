import { Routes } from '@angular/router';
import { AboutPage, ProductsPage, ShopLayout } from './shop-layout';

export const shopRoutes: Routes = [
  {
    path: 'shop',
    component: ShopLayout,
    children: [
      { path: 'products', component: ProductsPage },
      { path: 'about', component: AboutPage },
    ],
  },
];
