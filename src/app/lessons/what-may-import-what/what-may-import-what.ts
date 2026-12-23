import { Component, computed, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { breaksTheRule, brokenWithout, RULED, TANGLED } from './project';

@Component({
  selector: 'app-what-may-import-what',
  imports: [BuildIt, CodeSample, Experiment],
  templateUrl: './what-may-import-what.html',
  styleUrls: ['../../lesson/lesson.css', './what-may-import-what.css'],
})
export class WhatMayImportWhat {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);

  protected readonly ruled = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);

  protected readonly files = computed(() => (this.ruled() ? RULED : TANGLED));
  protected readonly broken = computed(() => brokenWithout(this.files(), 'cart'));
  protected readonly breaks = breaksTheRule;

  protected setRuled(ruled: boolean): void {
    this.ruled.set(ruled);
    this.guess.set(null);
    this.result.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.result.set({ guess, count: this.broken().length });
    this.progress.complete(this.slug());
  }

  // Copied from `ng build` in the two projects after moving cart/ away, shortened.
  protected readonly tangledBuild = `$ ng build
✘ [ERROR] Could not resolve "./cart/cart-page/cart-page"
    src/app/app.routes.ts:6:46:
✘ [ERROR] Could not resolve "../../cart/cart-store"
    src/app/catalogue/book-list/book-list.ts:2:26:
✘ [ERROR] Could not resolve "../../cart/price"
    src/app/orders/order-list/order-list.ts:2:22:
✘ [ERROR] Could not resolve "../../cart/cart-store"
    src/app/shared/header/header.ts:2:26:`;

  protected readonly ruledBuild = `$ ng build
✘ [ERROR] Could not resolve "./cart/cart-page/cart-page"
    src/app/app.routes.ts:6:46:`;

  protected readonly importsCode = `// shared/header/header.ts: shared code reaches into a feature
import { CartStore } from '../../cart/cart-store';

// catalogue/book-list/book-list.ts: one feature reaches into another
import { CartStore } from '../../cart/cart-store';

// The same two lines once the store lives in shared/
import { CartStore } from '../cart-store';
import { CartStore } from '../../shared/cart-store';`;

  // shared-rule.cjs in this lesson's folder, which the test runs.
  protected readonly ruleCode = `// eslint.config.js: nothing in shared/ may import from a feature.
const tseslint = require('typescript-eslint');

module.exports = [
  {
    files: ['src/app/shared/**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/cart/**', '**/catalogue/**', '**/orders/**'],
              message: 'shared/ must not import a feature.',
            },
          ],
        },
      ],
    },
  },
];`;

  protected readonly lintOutput = `$ eslint src/app/shared
src/app/shared/header/header.ts
  2:1  error  no-restricted-imports
    '../../cart/cart-store' import is restricted from being used
    by a pattern. shared/ must not import a feature`;

  // The "Now build it" solution: the files in solution/, each under a comment with its path.
  protected readonly storeCode = `// shared/cart-store.ts
import { Service, signal } from '@angular/core';

@Service()
export class CartStore {
  readonly bookIds = signal<readonly string[]>([]);

  add(bookId: string): void {
    this.bookIds.update((ids) => [...ids, bookId]);
  }
}`;

  protected readonly listCode = `// catalogue/book-list.ts
import { Component, inject } from '@angular/core';
import { CartStore } from '../shared/cart-store';

@Component({
  selector: 'app-book-list',
  template: \`<button type="button" (click)="cart.add('emma')">Add Emma</button>\`,
})
export class BookList {
  protected readonly cart = inject(CartStore);
}`;

  protected readonly pageCode = `// cart/cart-page.ts
import { Component, inject } from '@angular/core';
import { CartStore } from '../shared/cart-store';

@Component({
  selector: 'app-cart-page',
  template: \`<p>Books in your cart: {{ cart.bookIds().length }}</p>\`,
})
export class CartPage {
  protected readonly cart = inject(CartStore);
}`;

  protected readonly routesCode = `// app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./catalogue/book-list').then((m) => m.BookList),
  },
  {
    path: 'cart',
    loadComponent: () => import('./cart/cart-page').then((m) => m.CartPage),
  },
];`;
}
