import {
  ChangeDetectorRef,
  Component,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { DemoRouter } from '../keep-filters-in-the-url/demo-router';
import { LAYOUT_ROUTES, PAGE_ROUTES } from './admin';

@Component({
  selector: 'app-a-layout-that-stays',
  imports: [BuildIt, CodeSample, DemoRouter, Experiment],
  templateUrl: './a-layout-that-stays.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class ALayoutThatStays {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required(DemoRouter);

  protected readonly shared = signal(false);
  protected readonly routes = computed(() => (this.shared() ? LAYOUT_ROUTES : PAGE_ROUTES));
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setShared(shared: boolean): void {
    this.shared.set(shared);
    this.guess.set(null);
    this.result.set(null);
    this.round.update((round) => round + 1);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    // A new demo, drawn at once, so that the page can use it.
    this.result.set(null);
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const demo = this.demo();
    await demo.ready;
    demo.element.querySelector('input')!.value = 'Call Ana';
    await demo.press('[data-go="customers"]');
    await demo.press('[data-go="orders"]');
    const count = Number(demo.element.querySelector('output')!.textContent);
    this.result.set({ guess, count });
    this.progress.complete(this.slug());
  }

  protected readonly pagesCode = `export const routes: Routes = [
  { path: 'orders', component: OrdersPage },
  { path: 'customers', component: CustomersPage },
];

// The template of OrdersPage, and again of CustomersPage:
<app-side-menu />
<app-orders />`;

  protected readonly layoutCode = `export const routes: Routes = [
  {
    path: '',
    component: MenuLayout,
    children: [
      { path: 'orders', component: Orders },
      { path: 'customers', component: Customers },
    ],
  },
];

// The template of MenuLayout:
<app-side-menu />
<router-outlet />`;

  protected readonly rootCode = `// The template of the root component:
<app-header />
<router-outlet />`;

  // The "Now build it" solution: the source of the files that build-it.spec.ts runs, and it
  // checks that this is the same code.
  protected readonly layoutSolution = `@Component({
  selector: 'app-shop-layout',
  imports: [RouterLink, RouterOutlet],
  template: \`
    <nav aria-label="Shop">
      <a routerLink="products">Products</a>
      <a routerLink="about">About</a>
      <label>Find <input type="search" /></label>
    </nav>
    <router-outlet />
  \`,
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
export class AboutPage {}`;
  protected readonly routesSolution = `export const shopRoutes: Routes = [
  {
    path: 'shop',
    component: ShopLayout,
    children: [
      { path: 'products', component: ProductsPage },
      { path: 'about', component: AboutPage },
    ],
  },
];`;
}
