import { Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { provideRouter } from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { DemoApp } from '../../lesson/demo-router/demo-app';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { App } from './app';
import { routes } from './app.routes';

interface Result {
  readonly guess: number;
  readonly count: number;
  /** The href attribute of the demo's link and of its button. */
  readonly link: string | null;
  readonly button: string | null;
}

@Component({
  selector: 'app-link-or-button',
  imports: [BuildIt, CodeSample, Experiment],
  templateUrl: './link-or-button.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './link-or-button.css',
  ],
})
export class LinkOrButton {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly demo = new DemoApp();

  protected readonly guess = signal<number | null>(null);
  protected readonly running = signal(false);
  protected readonly result = signal<Result | null>(null);

  // app.ts, which the stage runs, without the line that gives it the demo's look. The spec checks
  // they are the same.
  protected readonly appCode = `import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-menu',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: \`
    <nav aria-label="Demo menu">
      <a routerLink="/books" routerLinkActive="active" ariaCurrentWhenActive="page">Books link</a>
      <button type="button" class="btn" (click)="openBooks()">Books button</button>
    </nav>
    <router-outlet />
  \`,
})
export class App {
  private readonly router = inject(Router);

  protected openBooks() {
    this.router.navigateByUrl('/books');
  }
}`;

  protected readonly markCode = `<a routerLink="/books" routerLinkActive="active" ariaCurrentWhenActive="page">
  Books
</a>`;

  protected readonly styleCode = `a.active {
  font-weight: bold;
}`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionRoutes = `import { Routes } from '@angular/router';
import { Books } from './books';
import { Home } from './home';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'books', component: Books },
];`;

  protected readonly solutionHome = `import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: '<h1>Home</h1>',
})
export class Home {}`;

  protected readonly solutionBooks = `import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-books',
  template: '<h1>Books</h1><button type="button" (click)="done()">I’m done</button>',
})
export class Books {
  private readonly router = inject(Router);

  protected done() {
    this.router.navigateByUrl('/');
  }
}`;

  protected readonly solutionClass = `import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styles: 'a[aria-current="page"] { font-weight: bold; }',
})
export class App {}`;

  protected readonly solutionTemplate = `<nav>
  <a
    routerLink="/"
    routerLinkActive
    ariaCurrentWhenActive="page"
    [routerLinkActiveOptions]="{ exact: true }"
  >
    Home
  </a>
  <a routerLink="/books" routerLinkActive ariaCurrentWhenActive="page">Books</a>
</nav>
<router-outlet />`;

  /** Draws the demo and reads the address of each of the two from the page. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    this.result.set(null);
    this.running.set(true);

    const stage = this.stage().nativeElement;
    const app = await this.demo.start(stage, {
      root: App,
      providers: [provideRouter(routes)],
      url: '/',
    });
    if (!app) return;
    const link = stage.querySelector('nav a')!.getAttribute('href');
    const button = stage.querySelector('nav button')!.getAttribute('href');
    const count = [link, button].filter((href) => href !== null).length;
    this.result.set({ guess, count, link, button });
  }
}
