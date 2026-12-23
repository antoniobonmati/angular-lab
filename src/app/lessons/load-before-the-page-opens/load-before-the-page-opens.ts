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
import { LIBRARY_PROVIDERS, PAGE_LOADS_ROUTES, RESOLVED_ROUTES } from './library';

@Component({
  selector: 'app-load-before-the-page-opens',
  imports: [BuildIt, CodeSample, DemoRouter, Experiment],
  templateUrl: './load-before-the-page-opens.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class LoadBeforeThePageOpens {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required(DemoRouter);

  protected readonly resolved = signal(false);
  protected readonly routes = computed(() =>
    this.resolved() ? RESOLVED_ROUTES : PAGE_LOADS_ROUTES,
  );
  protected readonly providers = LIBRARY_PROVIDERS;
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setResolved(resolved: boolean): void {
    this.resolved.set(resolved);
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
    const opened = demo.navigation();
    demo.click('[data-go="books"]');
    await opened;
    // Count what the page shows at the moment the router has opened it.
    demo.render();
    const count = demo.element.querySelectorAll('.books li').length;
    this.result.set({ guess, count });
    this.progress.complete(this.slug());
  }

  protected readonly pageCode = `export class BooksPage {
  protected readonly books = httpResource<Book[]>(() => '/api/books', {
    defaultValue: [],
  });
}`;

  protected readonly resolveCode = `const booksResolver: ResolveFn<Book[]> = () =>
  inject(HttpClient).get<Book[]>('/api/books');

// In the routes. The page opens when the books are here.
{ path: 'books', component: BooksPage, resolve: { books: booksResolver } }

// The page, with withComponentInputBinding().
export class BooksPage {
  readonly books = input.required<Book[]>();
}`;

  protected readonly waitingCode = `protected readonly router = inject(Router);

// In the template of the root component:
@if (router.currentNavigation()) {
  <p role="status">Opening the page…</p>
}`;

  protected readonly errorCode = `const booksResolver: ResolveFn<Book[]> = () => {
  const router = inject(Router);
  return inject(HttpClient)
    .get<Book[]>('/api/books')
    .pipe(catchError(() => of(new RedirectCommand(router.parseUrl('/offline')))));
};`;

  // The "Now build it" solution: the source of the files that build-it.spec.ts runs, and it
  // checks that this is the same code.
  protected readonly pageSolution = `export const teamResolver: ResolveFn<string[]> = () =>
  of(['Ada', 'Grace', 'Linus']).pipe(delay(1000));

@Component({
  selector: 'app-team-page',
  template: \`
    <ul>
      @for (name of team(); track name) {
        <li>{{ name }}</li>
      }
    </ul>
  \`,
})
export class TeamPage {
  readonly team = input.required<string[]>();
}`;
  protected readonly routesSolution = `export const teamRoutes: Routes = [
  { path: 'team', component: TeamPage, resolve: { team: teamResolver } },
];

// In app.config.ts, add this to providers.
export const teamRouter = provideRouter(teamRoutes, withComponentInputBinding());`;
}
