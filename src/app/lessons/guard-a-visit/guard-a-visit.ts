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
import { DemoApp } from '../share-a-store/demo-router';
import { DemoSite, guardedRoutes, LoadLog, Session } from './demo';
import { InDepth } from './in-depth';

interface Result {
  readonly guess: number;
  readonly count: number;
  readonly useCanMatch: boolean;
}

@Component({
  selector: 'app-guard-a-visit',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './guard-a-visit.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class GuardAVisit {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly demo = new DemoApp();

  protected readonly useCanMatch = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly running = signal(false);
  protected readonly result = signal<Result | null>(null);

  protected readonly guardLine = computed(
    () => `${this.useCanMatch() ? 'canMatch' : 'canActivate'}: [signedInOnly],`,
  );

  protected readonly routesCode = computed(
    () => `export const signedInOnly = () =>
  inject(Session).signedIn() || inject(Router).parseUrl('/sign-in');

export const routes: Routes = [
  { path: 'sign-in', component: SignInPage },
  {
    path: 'admin',
    ${this.guardLine()}
    loadChildren: () => import('./admin-routes').then((m) => m.adminRoutes),
  },
];`,
  );

  protected readonly childCode = `export const adminRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./admin-page').then((m) => m.AdminPage),
  },
];`;

  // The "Now build it" solution: the source of edit-page.ts. build-it.spec.ts runs it and
  // checks that this is the same code.
  protected readonly editCode = `@Component({
  selector: 'app-edit-page',
  imports: [RouterLink],
  template: \`
    <input aria-label="Text" (input)="dirty.set(true)" />
    <button type="button" (click)="dirty.set(false)">Save</button>
    <a routerLink="/">Home</a>
  \`,
})
export class EditPage {
  readonly dirty = signal(false);
}

export const unsavedChanges: CanDeactivateFn<EditPage> = (page) =>
  !page.dirty() || confirm('Leave without saving?');

@Component({ selector: 'app-start-page', template: '<h1>Home</h1>' })
export class StartPage {}

export const editRoutes: Routes = [
  { path: '', component: StartPage },
  { path: 'edit', component: EditPage, canDeactivate: [unsavedChanges] },
];`;

  protected readonly solutionLine = 'canDeactivate: [unsavedChanges]';

  constructor() {
    inject(DestroyRef).onDestroy(() => this.demo.stop());
  }

  protected setUseCanMatch(useCanMatch: boolean): void {
    this.demo.stop();
    this.useCanMatch.set(useCanMatch);
    this.guess.set(null);
    this.running.set(false);
    this.result.set(null);
  }

  /** Starts on Home, signed out, and asks for Admin. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    const useCanMatch = this.useCanMatch();
    this.running.set(true);
    this.result.set(null);
    this.progress.complete(this.slug());

    const app = await this.demo.start(this.stage().nativeElement, {
      root: DemoSite,
      providers: [provideRouter(guardedRoutes(useCanMatch)), Session, LoadLog],
      url: '/',
    });
    if (!app) return;
    await app.injector.get(Router).navigateByUrl('/admin');
    await app.whenStable();
    if (app.destroyed) return;
    this.result.set({ guess, useCanMatch, count: app.injector.get(LoadLog).lines().length });
  }
}
