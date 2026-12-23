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
import {
  provideRouter,
  Router,
  RouteReuseStrategy,
  withComponentInputBinding,
} from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { DemoApp } from '../share-a-store/demo-router';
import { bookRoutes, DemoBooks, NewPageForNewId, PageLog } from './demo';
import { InDepth } from './in-depth';

interface Result {
  readonly guess: number;
  readonly count: number;
  readonly neverReuse: boolean;
}

const STRATEGY_LINE = '{ provide: RouteReuseStrategy, useClass: NewPageForNewId },';

@Component({
  selector: 'app-same-component-new-parameter',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './same-component-new-parameter.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class SameComponentNewParameter {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly demo = new DemoApp();

  protected readonly neverReuse = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly running = signal(false);
  protected readonly result = signal<Result | null>(null);

  protected readonly pageCode = `export class BookPage {
  private readonly route = inject(ActivatedRoute);

  // Three ways to read books/:id
  readonly id = input.required<string>();
  readonly streamId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
  );
  readonly snapshotId = this.route.snapshot.paramMap.get('id');
}`;

  protected readonly providersMark = computed(() =>
    this.neverReuse() ? STRATEGY_LINE : 'withComponentInputBinding()',
  );

  protected readonly providersCode = computed(() => {
    const router = `provideRouter(
    [{ path: 'books/:id', component: BookPage }],
    withComponentInputBinding(),
  ),`;
    if (!this.neverReuse()) return `providers: [\n  ${router}\n]`;
    return `class NewPageForNewId extends BaseRouteReuseStrategy {
  override shouldReuseRoute(
    future: ActivatedRouteSnapshot,
    current: ActivatedRouteSnapshot,
  ): boolean {
    return (
      super.shouldReuseRoute(future, current) &&
      future.params['id'] === current.params['id']
    );
  }
}

providers: [
  ${router}
  ${STRATEGY_LINE}
]`;
  });

  // The "Now build it" solution: the source of recipe-page.ts. build-it.spec.ts runs it and
  // checks that this is the same code.
  protected readonly recipeCode = `@Component({
  selector: 'app-recipe-page',
  imports: [RouterLink],
  template: \`
    <h1>Recipe {{ id() }}</h1>
    <input #field aria-label="Note" [value]="note()" (input)="note.set(field.value)" />
    <a [routerLink]="['/recipes', next()]">Next</a>
  \`,
})
export class RecipePage {
  readonly id = input.required<string>();
  protected readonly note = linkedSignal({ source: this.id, computation: () => '' });
  protected readonly next = computed(() => Number(this.id()) + 1);
}

export const recipeRoutes: Routes = [{ path: 'recipes/:id', component: RecipePage }];`;

  protected readonly solutionLine = "linkedSignal({ source: this.id, computation: () => '' })";

  constructor() {
    inject(DestroyRef).onDestroy(() => this.demo.stop());
  }

  protected setNeverReuse(neverReuse: boolean): void {
    this.demo.stop();
    this.neverReuse.set(neverReuse);
    this.guess.set(null);
    this.running.set(false);
    this.result.set(null);
  }

  /** Starts on book 1, then goes to book 2 and book 3. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    const neverReuse = this.neverReuse();
    this.running.set(true);
    this.result.set(null);
    this.progress.complete(this.slug());

    const app = await this.demo.start(this.stage().nativeElement, {
      root: DemoBooks,
      providers: [
        provideRouter(bookRoutes, withComponentInputBinding()),
        PageLog,
        ...(neverReuse ? [{ provide: RouteReuseStrategy, useClass: NewPageForNewId }] : []),
      ],
      url: '/books/1',
    });
    if (!app) return;
    const router = app.injector.get(Router);
    for (const url of ['/books/2', '/books/3']) {
      await router.navigateByUrl(url);
      await app.whenStable();
      if (app.destroyed) return;
    }
    this.result.set({ guess, neverReuse, count: app.injector.get(PageLog).made });
  }
}
