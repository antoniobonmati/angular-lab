import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  templateUrl: './in-depth.html',
  styleUrls: ['../../lesson/lesson.css'],
  styles: `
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
