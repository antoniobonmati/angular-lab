import { Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { NavigationEnd, provideRouter, Router } from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { DemoApp } from '../../lesson/demo-router/demo-app';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { App } from './app';
import { routes } from './app.routes';

@Component({
  selector: 'app-two-pages-no-reload',
  imports: [BuildIt, CodeSample, Experiment],
  templateUrl: './two-pages-no-reload.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './pages.css',
  ],
})
export class TwoPagesNoReload {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly demo = new DemoApp();

  protected readonly guess = signal<number | null>(null);
  protected readonly running = signal(false);
  protected readonly address = signal('/');
  protected readonly result = signal<{ guess: number; count: number } | null>(null);

  // app.routes.ts, app.ts, home.ts and about.ts, which the stage runs, without the lines that
  // give them the demo's look. The spec checks they are the same.
  protected readonly routesCode = `import { Routes } from '@angular/router';
import { About } from './about';
import { Home } from './home';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'about', component: About },
];`;

  protected readonly appCode = `import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-two-pages',
  imports: [RouterLink, RouterOutlet],
  template: \`
    <label>Box in App <input autocomplete="off" /></label>
    <nav aria-label="Demo pages">
      <a routerLink="/">Home</a>
      <a routerLink="/about">About</a>
    </nav>
    <router-outlet />
  \`,
})
export class App {}`;

  protected readonly homeCode = `import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: \`
    <p><b>Home</b></p>
    <label>Box in Home <input autocomplete="off" /></label>
  \`,
})
export class Home {}`;

  protected readonly aboutCode = `import { Component } from '@angular/core';

@Component({
  selector: 'app-about',
  template: '<p><b>About</b></p>',
})
export class About {}`;

  protected readonly configCode = `providers: [
  provideRouter(routes),
]`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionRoutes = `import { Routes } from '@angular/router';
import { About } from './about';
import { Home } from './home';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'about', component: About },
];`;

  protected readonly solutionHome = `import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: '<h1>Home</h1>',
})
export class Home {}`;

  protected readonly solutionAbout = `import { Component } from '@angular/core';

@Component({
  selector: 'app-about',
  template: '<h1>About</h1>',
})
export class About {}`;

  protected readonly solutionClass = `import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './app.html',
})
export class App {}`;

  protected readonly solutionTemplate = `<label>A note <input /></label>
<nav>
  <a routerLink="/">Home</a>
  <a routerLink="/about">About</a>
</nav>
<router-outlet />`;

  /** Types in both boxes, then follows the link to About and the link back. */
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
      providers: [provideRouter(routes)],
      url: '/',
    });
    if (!app) return;
    const router = app.injector.get(Router);
    router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) this.address.set(router.url);
    });

    const [inApp, inHome] = stage.querySelectorAll('input');
    inApp.value = 'milk';
    inHome.value = 'bread';
    for (const link of ['/about', '/']) {
      stage.querySelector<HTMLAnchorElement>(`a[href$="#${link}"]`)!.click();
      await app.whenStable();
      if (app.destroyed) return;
    }
    const filled = [...stage.querySelectorAll('input')].filter((box) => box.value);
    this.result.set({ guess, count: filled.length });
  }
}
