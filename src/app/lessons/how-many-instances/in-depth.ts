import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  templateUrl: './in-depth.html',
  styles: `
    :host {
      display: block;
      grid-column: 1 / -1;
      margin-top: 48px;
    }

    /* Two columns read top to bottom; one on phones. */
    div {
      columns: 2;
      column-gap: clamp(28px, 4vw, 64px);
      margin-top: 12px;
    }

    section {
      display: grid;
      gap: 12px;
      padding-bottom: 28px;
      break-inside: avoid;
    }

    h2 {
      font-size: 1.7rem;
    }

    h3 {
      font-size: 1.2rem;
      line-height: 1.3;
    }

    ul {
      display: grid;
      gap: 6px;
      padding-left: 20px;
      list-style: disc;
    }

    @media (max-width: 860px) {
      div {
        columns: 1;
      }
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
