import { Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { provideRouter } from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { DemoApp } from '../../lesson/demo-router/demo-app';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Check, check, DemoAdmin, demoRoutes } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-test-a-route',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './test-a-route.html',
  styleUrls: ['../../lesson/lesson.css', './test-a-route.css'],
})
export class TestARoute {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly demo = new DemoApp();

  protected readonly guarded = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly running = signal(false);
  protected readonly checks = signal<readonly Check[]>([]);
  protected readonly result = signal<{ guess: number; count: number; guarded: boolean } | null>(
    null,
  );

  protected setGuarded(guarded: boolean): void {
    this.demo.stop();
    this.guarded.set(guarded);
    this.guess.set(null);
    this.running.set(false);
    this.checks.set([]);
    this.result.set(null);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    const guarded = this.guarded();
    this.running.set(true);
    this.checks.set([]);
    this.result.set(null);
    this.progress.complete(this.slug());

    const app = await this.demo.start(this.stage().nativeElement, {
      root: DemoAdmin,
      providers: [provideRouter(demoRoutes(guarded))],
      url: '/',
    });
    if (!app) return;
    const checks = await check(app);
    await app.whenStable();
    if (app.destroyed) return;
    this.checks.set(checks);
    this.result.set({ guess, guarded, count: checks.filter((one) => one.passes).length });
  }

  protected readonly routesCode = computed(
    () => `export const signedInOnly = () =>
  inject(Session).signedIn() ||
  inject(Router).parseUrl('/sign-in');

export const adminRoutes: Routes = [
  { path: 'sign-in', component: SignInPage },
  {
    path: 'admin',
    component: AdminPage,${this.guarded() ? '\n    canActivate: [signedInOnly],' : ''}
  },
];`,
  );

  // admin.spec.ts as it is, and what it printed. test-a-route.spec.ts checks the first.
  protected readonly specCode = `import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { adminRoutes, Session, SignInPage, signedInOnly } from './admin';

describe('the admin area', () => {
  it('the guard, alone, answers /sign-in to a signed-out visitor', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });

    const answer = TestBed.runInInjectionContext(signedInOnly);

    expect(String(answer)).toBe('/sign-in');
  });

  it('a signed-out visit to /admin ends on /sign-in', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(adminRoutes)] });
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/admin', SignInPage);

    expect(TestBed.inject(Router).url).toBe('/sign-in');
  });

  it('a signed-in visit to /admin shows the admin page', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(adminRoutes)] });
    TestBed.inject(Session).signedIn.set(true);

    const harness = await RouterTestingHarness.create('/admin');

    expect(harness.routeNativeElement?.textContent).toBe('Admin');
  });
});`;

  protected readonly outputCode = `$ ng test --include="src/app/lessons/test-a-route/admin.spec.ts" --reporters=verbose

✓ angular-lab the admin area > the guard, alone, answers /sign-in to a signed-out visitor 8ms
✓ angular-lab the admin area > a signed-out visit to /admin ends on /sign-in 15ms
✓ angular-lab the admin area > a signed-in visit to /admin shows the admin page 3ms
Test Files  1 passed (1)
     Tests  3 passed (3)`;

  // The "Now build it" solution: account.ts and account.spec.ts, which runs with the other
  // tests. build-it.spec.ts checks that this is the same code.
  protected readonly accountCode = `@Component({ selector: 'app-start-page', template: '<h1>Home</h1>' })
export class StartPage {}

@Component({ selector: 'app-account-page', template: '<h1>Account</h1>' })
export class AccountPage {}

/** Only your own account. “7” stands in for the id of the signed-in user. */
export const ownerOnly: CanActivateFn = (route) =>
  route.paramMap.get('id') === '7' || inject(Router).parseUrl('/');

export const accountRoutes: Routes = [
  { path: '', component: StartPage },
  { path: 'account/:id', component: AccountPage, canActivate: [ownerOnly] },
];`;

  protected readonly accountSpecCode = `describe('the account route', () => {
  async function visit(url: string): Promise<string> {
    TestBed.configureTestingModule({ providers: [provideRouter(accountRoutes)] });
    await RouterTestingHarness.create(url);
    return TestBed.inject(Router).url;
  }

  it('opens my own account', async () => {
    expect(await visit('/account/7')).toBe('/account/7');
  });

  it('sends me home from another account', async () => {
    expect(await visit('/account/8')).toBe('/');
  });
});`;
}
