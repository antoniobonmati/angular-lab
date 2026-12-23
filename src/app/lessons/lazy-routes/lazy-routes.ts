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
import { PreloadAllModules, provideRouter, Router, withPreloading } from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { DemoApp } from '../share-a-store/demo-router';
import { DemoLibrary, libraryRoutes, LoadLog } from './demo';
import { InDepth } from './in-depth';

interface Result {
  readonly guess: number;
  readonly count: number;
  readonly preload: boolean;
}

@Component({
  selector: 'app-lazy-routes',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './lazy-routes.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class LazyRoutes {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly demo = new DemoApp();

  protected readonly preload = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly running = signal(false);
  protected readonly result = signal<Result | null>(null);

  protected readonly routesCode = `export const routes: Routes = [
  { path: '', component: HomePage },
  {
    path: 'reports',
    loadComponent: () => import('./reports-page').then((m) => m.ReportsPage),
  },
  {
    path: 'settings',
    loadComponent: () => import('./settings-page').then((m) => m.SettingsPage),
  },
];`;

  protected readonly providersMark = computed(() =>
    this.preload() ? 'withPreloading(PreloadAllModules)' : 'provideRouter(routes)',
  );

  protected readonly providersCode = computed(() =>
    this.preload()
      ? `providers: [
  provideRouter(routes, withPreloading(PreloadAllModules)),
]`
      : `providers: [
  provideRouter(routes),
]`,
  );

  // The "Now build it" solution: the source of help-page.ts and help-routes.ts.
  // build-it.spec.ts runs those files and checks that this is the same code.
  protected readonly helpPageCode = `@Component({
  selector: 'app-help-page',
  template: '<h1>How can we help?</h1>',
})
export default class HelpPage {}`;

  protected readonly helpRoutesCode = `@Component({
  selector: 'app-start-page',
  template: '<h1>Start</h1>',
})
export class StartPage {}

export const helpRoutes: Routes = [
  { path: '', component: StartPage },
  { path: 'help', loadComponent: () => import('./help-page') },
];`;

  protected readonly solutionLine = "loadComponent: () => import('./help-page')";

  constructor() {
    inject(DestroyRef).onDestroy(() => this.demo.stop());
  }

  protected setPreload(preload: boolean): void {
    this.demo.stop();
    this.preload.set(preload);
    this.guess.set(null);
    this.running.set(false);
    this.result.set(null);
  }

  /** Starts on Home, then goes to Reports, Home and Reports again. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    const preload = this.preload();
    this.running.set(true);
    this.result.set(null);
    this.progress.complete(this.slug());

    const app = await this.demo.start(this.stage().nativeElement, {
      root: DemoLibrary,
      providers: [
        provideRouter(libraryRoutes(), ...(preload ? [withPreloading(PreloadAllModules)] : [])),
        LoadLog,
      ],
      url: '/',
    });
    if (!app) return;
    const router = app.injector.get(Router);
    for (const url of ['/reports', '/', '/reports']) {
      await router.navigateByUrl(url);
      await app.whenStable();
      if (app.destroyed) return;
    }
    this.result.set({ guess, preload, count: app.injector.get(LoadLog).lines().length });
  }
}
