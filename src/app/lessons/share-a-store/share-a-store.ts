import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { DemoShop, shopRoutes, StoreLog } from './demo';
import { DemoApp } from './demo-router';
import { InDepth } from './in-depth';

interface Result {
  readonly guess: number;
  readonly count: number;
  readonly onChildren: boolean;
}

const PROVIDERS = 'providers: [CartStore],';

@Component({
  selector: 'app-share-a-store',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './share-a-store.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class ShareAStore {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly demo = new DemoApp();

  protected readonly onChildren = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly running = signal(false);
  protected readonly result = signal<Result | null>(null);

  protected readonly providersLine = PROVIDERS;

  protected readonly routesCode = computed(() => {
    const onParent = this.onChildren() ? '' : `\n    ${PROVIDERS}`;
    const onChild = this.onChildren() ? `,\n        ${PROVIDERS}\n      ` : ' ';
    return `export const routes: Routes = [
  {
    path: 'shop',${onParent}
    children: [
      { path: 'books', component: BooksPage${onChild}},
      { path: 'cart', component: CartPage${onChild}},
    ],
  },
];`;
  });

  protected readonly storeCode = `@Service({ autoProvided: false })
export class CartStore {
  readonly books = signal(0);

  add(): void {
    this.books.update((books) => books + 1);
  }
}

export class CartPage {
  protected readonly cart = inject(CartStore);
}`;

  // The "Now build it" solution: the source of draft-store.ts and draft-routes.ts.
  // build-it.spec.ts runs those files and checks that this is the same code.
  protected readonly draftStoreCode = `@Service({ autoProvided: false })
export class DraftStore {
  readonly title = signal('');
}`;

  protected readonly draftRoutesCode = `@Component({
  selector: 'app-write-page',
  imports: [RouterLink],
  template: \`
    <label for="title">Title</label>
    <input #field id="title" [value]="draft.title()" (input)="draft.title.set(field.value)" />
    <a routerLink="../preview">Preview</a>
  \`,
})
export class WritePage {
  protected readonly draft = inject(DraftStore);
}

@Component({
  selector: 'app-preview-page',
  imports: [RouterLink],
  template: \`
    <p>Title: {{ draft.title() }}</p>
    <a routerLink="../write">Back to writing</a>
  \`,
})
export class PreviewPage {
  protected readonly draft = inject(DraftStore);
}

export const draftRoutes: Routes = [
  {
    path: 'draft',
    providers: [DraftStore],
    children: [
      { path: 'write', component: WritePage },
      { path: 'preview', component: PreviewPage },
    ],
  },
];`;

  protected readonly solutionLine = 'providers: [DraftStore],';

  constructor() {
    inject(DestroyRef).onDestroy(() => this.demo.stop());
  }

  protected setOnChildren(onChildren: boolean): void {
    this.demo.stop();
    this.onChildren.set(onChildren);
    this.guess.set(null);
    this.running.set(false);
    this.result.set(null);
  }

  /** Starts the shop, adds a book, and visits Books, Cart, Books, Cart. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    const onChildren = this.onChildren();
    this.running.set(true);
    this.result.set(null);
    this.progress.complete(this.slug());

    const host = this.stage().nativeElement;
    const app = await this.demo.start(host, {
      root: DemoShop,
      providers: [provideRouter(shopRoutes(onChildren)), StoreLog],
      url: '/shop/books',
    });
    if (!app) return;
    host.querySelector('button')?.click();
    const router = app.injector.get(Router);
    for (const url of ['/shop/cart', '/shop/books', '/shop/cart']) {
      await router.navigateByUrl(url);
      await app.whenStable();
      if (app.destroyed) return;
    }
    this.result.set({ guess, onChildren, count: app.injector.get(StoreLog).made });
  }
}
