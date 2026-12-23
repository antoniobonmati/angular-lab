import {
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  provideRouter,
  Router,
  withComponentInputBinding,
  withViewTransitions,
} from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { DemoApp } from '../share-a-store/demo-router';
import { countTransitions, DemoGallery, galleryRoutes, TransitionLog } from './demo';
import { InDepth } from './in-depth';

interface Result {
  readonly guess: number;
  readonly count: number;
  readonly onlyNewPages: boolean;
  /** The browser has View Transitions. */
  readonly supported: boolean;
  readonly reducedMotion: boolean;
}

@Component({
  selector: 'app-animate-between-pages',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './animate-between-pages.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class AnimateBetweenPages {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly document = inject(DOCUMENT);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly demo = new DemoApp();

  protected readonly onlyNewPages = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly running = signal(false);
  protected readonly result = signal<Result | null>(null);

  protected readonly providersMark = computed(() =>
    this.onlyNewPages() ? 'transition.skipTransition();' : 'withViewTransitions(',
  );

  protected readonly providersCode = computed(() => {
    const skip = this.onlyNewPages()
      ? `
      onViewTransitionCreated: ({ transition, from, to }) => {
        if (from.firstChild?.routeConfig === to.firstChild?.routeConfig) {
          transition.skipTransition();
        }
      },`
      : '';
    return `providers: [
  provideRouter(
    routes,
    withComponentInputBinding(),
    withViewTransitions({
      skipInitialTransition: true,${skip}
    }),
  ),
]`;
  });

  protected readonly cssCode = `/* The same name on the old and the new page: the browser moves it. */
.photo {
  view-transition-name: lesson-photo;
}`;

  // The "Now build it" solution: the source of page-transitions.ts and page-transitions.css.
  // build-it.spec.ts runs them and checks that this is the same code.
  protected readonly transitionsCode = `/** The route entry of the page an address shows, however deep. */
function page(route: ActivatedRouteSnapshot) {
  while (route.firstChild) route = route.firstChild;
  return route.routeConfig;
}

export const pageTransitions = withViewTransitions({
  skipInitialTransition: true,
  onViewTransitionCreated: ({ transition, from, to }) => {
    if (page(from) === page(to)) transition.skipTransition();
  },
});`;

  protected readonly transitionsCss = `h1 {
  width: fit-content;
  view-transition-name: page-title;
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}`;

  protected readonly solutionLine = 'transition.skipTransition()';

  constructor() {
    inject(DestroyRef).onDestroy(() => this.demo.stop());
  }

  protected setOnlyNewPages(onlyNewPages: boolean): void {
    this.demo.stop();
    this.onlyNewPages.set(onlyNewPages);
    this.guess.set(null);
    this.running.set(false);
    this.result.set(null);
  }

  /** Starts on photo 1, then changes the parameter, the query, the page, and nothing. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    const onlyNewPages = this.onlyNewPages();
    this.running.set(true);
    this.result.set(null);
    this.progress.complete(this.slug());

    const app = await this.demo.start(this.stage().nativeElement, {
      root: DemoGallery,
      providers: [
        provideRouter(
          galleryRoutes,
          withComponentInputBinding(),
          withViewTransitions({
            skipInitialTransition: true,
            onViewTransitionCreated: countTransitions(onlyNewPages),
          }),
        ),
        TransitionLog,
      ],
      url: '/photos/1',
    });
    if (!app) return;
    const router = app.injector.get(Router);
    const log = app.injector.get(TransitionLog);
    for (const url of ['/photos/2', '/photos/2?zoom=yes', '/about', '/about']) {
      await router.navigateByUrl(url);
      // Let the animation end, so each change can be seen. A new one would cut it short.
      await log.latest?.finished.catch(() => undefined);
      await app.whenStable();
      if (app.destroyed) return;
    }
    const view = this.document.defaultView;
    this.result.set({
      guess,
      onlyNewPages,
      count: log.started - log.skipped,
      supported: 'startViewTransition' in this.document,
      reducedMotion: !!view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    });
  }
}
