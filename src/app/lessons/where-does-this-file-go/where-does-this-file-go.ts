import { Component, computed, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { FILES, foldersOf } from './project';

@Component({
  selector: 'app-where-does-this-file-go',
  imports: [BuildIt, CodeSample, Experiment],
  templateUrl: './where-does-this-file-go.html',
  styleUrls: ['../../lesson/lesson.css', './where-does-this-file-go.css'],
})
export class WhereDoesThisFileGo {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);

  protected readonly byFeature = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);

  protected readonly files = computed(() =>
    FILES.map((file) => ({
      path: this.byFeature() ? file.byFeature : file.byType,
      changes: !!file.changes,
    })).sort((a, b) => (a.path < b.path ? -1 : 1)),
  );

  /** The folders that hold a file to change. */
  protected readonly folders = computed(() =>
    foldersOf(
      this.files()
        .filter((file) => file.changes)
        .map((file) => file.path),
    ),
  );

  protected setByFeature(byFeature: boolean): void {
    this.byFeature.set(byFeature);
    this.guess.set(null);
    this.result.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.result.set({ guess, count: this.folders().length });
    this.progress.complete(this.slug());
  }

  // The output of real runs in a new project, without the tests and style files.
  protected readonly typeListing = `$ find src/app -type f ! -name '*.spec.ts' ! -name '*.css' | sort
src/app/app.config.ts
src/app/app.html
src/app/app.routes.ts
src/app/app.ts
src/app/components/book-list/book-list.html
src/app/components/book-list/book-list.ts
src/app/components/cart-page/cart-page.html
src/app/components/cart-page/cart-page.ts
src/app/components/order-list/order-list.html
src/app/components/order-list/order-list.ts
src/app/models/book.ts
src/app/models/order.ts
src/app/pipes/money-pipe.ts
src/app/services/books-api.ts
src/app/services/cart-store.ts
src/app/services/order-store.ts
src/app/services/orders-api.ts`;

  protected readonly featureListing = `$ find src/app -type f ! -name '*.spec.ts' ! -name '*.css' | sort
src/app/app.config.ts
src/app/app.html
src/app/app.routes.ts
src/app/app.ts
src/app/cart/cart-page/cart-page.html
src/app/cart/cart-page/cart-page.ts
src/app/cart/cart-store.ts
src/app/catalogue/book-list/book-list.html
src/app/catalogue/book-list/book-list.ts
src/app/catalogue/book.ts
src/app/catalogue/books-api.ts
src/app/orders/order-list/order-list.html
src/app/orders/order-list/order-list.ts
src/app/orders/order-store.ts
src/app/orders/order.ts
src/app/orders/orders-api.ts
src/app/shared/money-pipe.ts`;

  protected readonly generateOutput = `$ ng generate service orders/order-store
CREATE src/app/orders/order-store.spec.ts (341 bytes)
CREATE src/app/orders/order-store.ts (81 bytes)

$ ng generate component orders/order-list
CREATE src/app/orders/order-list/order-list.css (0 bytes)
CREATE src/app/orders/order-list/order-list.spec.ts (554 bytes)
CREATE src/app/orders/order-list/order-list.ts (200 bytes)
CREATE src/app/orders/order-list/order-list.html (25 bytes)`;

  protected readonly routesCode = `// app.routes.ts
export const routes: Routes = [
  {
    path: 'orders',
    loadChildren: () =>
      import('./orders/orders.routes').then((m) => m.ordersRoutes),
  },
];

// orders/orders.routes.ts
export const ordersRoutes: Routes = [{ path: '', component: OrderList }];`;

  protected readonly chunkOutput = `$ ng build
Lazy chunk files    | Names         |  Raw size
chunk-GO57QWMJ.js   | orders-routes | 344 bytes`;

  // The "Now build it" solution: solution/commands.sh, which build-it.spec.ts runs dry.
  protected readonly solutionCode = `ng generate interface orders/order
ng generate service orders/orders-api
ng generate service orders/order-store
ng generate component orders/order-list`;
}
