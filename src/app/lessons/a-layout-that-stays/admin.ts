// The demo's admin app, with a menu in every page and with one menu in a layout route.
import { Component, inject, Service } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Routes } from '@angular/router';

/** How many menus this app has built. */
@Service()
class Menus {
  built = 0;
}

@Component({
  selector: 'app-side-menu',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <p>
      Menu number <output>{{ number }}</output>
    </p>
    <label>A note <input type="text" autocomplete="off" /></label>
    <nav class="choices" aria-label="Demo pages">
      <button
        type="button"
        class="btn choice"
        data-go="orders"
        routerLink="/orders"
        routerLinkActive
        ariaCurrentWhenActive="page"
      >
        Orders
      </button>
      <button
        type="button"
        class="btn choice"
        data-go="customers"
        routerLink="/customers"
        routerLinkActive
        ariaCurrentWhenActive="page"
      >
        Customers
      </button>
    </nav>
  `,
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
class SideMenu {
  readonly number = ++inject(Menus).built;
}

@Component({
  selector: 'app-orders',
  template: `
    <ul>
      <li>Order 1: two lamps</li>
      <li>Order 2: a chair</li>
    </ul>
  `,
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
class Orders {}

@Component({
  selector: 'app-customers',
  template: `
    <ul>
      <li>Ana</li>
      <li>Ben</li>
    </ul>
  `,
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
class Customers {}

@Component({
  selector: 'app-orders-with-menu',
  imports: [Orders, SideMenu],
  template: '<app-side-menu /><app-orders />',
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
class OrdersWithMenu {}

@Component({
  selector: 'app-customers-with-menu',
  imports: [Customers, SideMenu],
  template: '<app-side-menu /><app-customers />',
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
class CustomersWithMenu {}

@Component({
  selector: 'app-menu-layout',
  imports: [RouterOutlet, SideMenu],
  template: '<app-side-menu /><router-outlet />',
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
class MenuLayout {}

const START: Routes[number] = { path: '', redirectTo: 'orders', pathMatch: 'full' };

export const PAGE_ROUTES: Routes = [
  START,
  { path: 'orders', component: OrdersWithMenu },
  { path: 'customers', component: CustomersWithMenu },
];

export const LAYOUT_ROUTES: Routes = [
  {
    path: '',
    component: MenuLayout,
    children: [
      START,
      { path: 'orders', component: Orders },
      { path: 'customers', component: Customers },
    ],
  },
];
