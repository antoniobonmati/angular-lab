import { Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { NavigationEnd, provideRouter, Router } from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { DemoApp } from '../../lesson/demo-router/demo-app';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { App } from './app';
import { routes as firstRoutes } from './routes-first';
import { routes as lastRoutes } from './routes-last';

interface Result {
  readonly guess: number;
  readonly count: number;
  /** The demo's three addresses and the page each one showed. */
  readonly pages: readonly { address: string; page: string }[];
}

@Component({
  selector: 'app-a-page-for-wrong-addresses',
  imports: [BuildIt, CodeSample, Experiment],
  templateUrl: './a-page-for-wrong-addresses.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    '../two-pages-no-reload/pages.css',
  ],
})
export class APageForWrongAddresses {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly demo = new DemoApp();

  /** Where the ** route is. */
  protected readonly wildcardFirst = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly running = signal(false);
  protected readonly address = signal('/');
  protected readonly result = signal<Result | null>(null);

  // routes-last.ts and routes-first.ts, which the stage runs. The spec checks they are the same.
  protected readonly lastCode = `import { Routes } from '@angular/router';
import { Books, Home, NotFound } from './pages';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'books', component: Books },
  { path: '**', component: NotFound },
];`;

  protected readonly firstCode = `import { Routes } from '@angular/router';
import { Books, Home, NotFound } from './pages';

export const routes: Routes = [
  { path: '**', component: NotFound },
  { path: '', component: Home },
  { path: 'books', component: Books },
];`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionNotFound = `import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: '<h1>Page not found</h1><a routerLink="/">Go to Home</a>',
})
export class NotFound {}`;

  protected readonly solutionRoutes = `import { Routes } from '@angular/router';
import { Home } from './home';
import { NotFound } from './not-found';

export const routes: Routes = [
  { path: '', component: Home },
  { path: '**', component: NotFound, title: 'Page not found' },
];`;

  protected readonly solutionHome = `import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: '<h1>Home</h1>',
})
export class Home {}`;

  protected readonly solutionTemplate = `<router-outlet />`;

  protected setWildcardFirst(first: boolean): void {
    this.demo.stop();
    this.wildcardFirst.set(first);
    this.guess.set(null);
    this.running.set(false);
    this.result.set(null);
  }

  /** Follows the demo's three links and notes the page each one shows. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    this.result.set(null);
    this.running.set(true);
    this.address.set('/');

    const stage = this.stage().nativeElement;
    const app = await this.demo.start(stage, {
      root: App,
      providers: [provideRouter(this.wildcardFirst() ? firstRoutes : lastRoutes)],
      url: '/',
    });
    if (!app) return;
    const router = app.injector.get(Router);
    router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) this.address.set(router.url);
    });

    const pages = [];
    for (const address of ['/', '/books', '/boks']) {
      stage.querySelector<HTMLAnchorElement>(`nav a[href$="#${address}"]`)!.click();
      await app.whenStable();
      if (app.destroyed) return;
      pages.push({ address, page: stage.querySelector('router-outlet + * b')!.textContent! });
    }
    const count = pages.filter(({ page }) => page === 'Page not found').length;
    this.result.set({ guess, count, pages });
  }
}
