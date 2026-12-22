import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  templateUrl: './in-depth.html',
  styles: `
    :host {
      display: grid;
      grid-column: 1 / -1;
      gap: 12px;
      max-width: 42rem;
      margin-top: 48px;
    }

    h2 {
      font-size: 1.7rem;
    }

    h3 {
      margin-top: 16px;
      font-size: 1.2rem;
      line-height: 1.3;
    }

    ul {
      display: grid;
      gap: 6px;
      padding-left: 20px;
      list-style: disc;
    }
  `,
})
export class InDepth {
  protected readonly orderCode = `// 1. asked first
@Component({ providers: [CartStore] })
export class CartPanel {}

// 2. asked next
{ path: 'shop', providers: [CartStore] }

// 3. root, asked last
@Service()
export class CartStore {}`;

  protected readonly cleanupCode = `provideRouter(
  routes,
  withAutoCleanupInjectors(),
);`;

  protected readonly bugCode = `@Component({
  selector: 'app-cart-badge',
  // A second, empty cart.
  providers: [CartStore],
  templateUrl: './cart-badge.html',
})
export class CartBadge {
  readonly cart = inject(CartStore);
}`;
}
