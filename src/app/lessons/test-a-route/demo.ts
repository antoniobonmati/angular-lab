// The page runs the routes of admin.ts and makes the same two checks as the first two tests.
import { Component, computed, inject, runInInjectionContext, ApplicationRef } from '@angular/core';
import { Router, RouterOutlet, Routes } from '@angular/router';
import { adminRoutes, signedInOnly } from './admin';

@Component({
  selector: 'app-home-page',
  host: { 'data-page': '' },
  template: '<p>Home</p>',
})
class HomePage {}

@Component({
  selector: 'app-demo-admin',
  imports: [RouterOutlet],
  template: `
    <p>
      Address in the demo: <code>{{ address() }}</code>
    </p>
    <router-outlet />
  `,
})
export class DemoAdmin {
  private readonly router = inject(Router);
  protected readonly address = computed(() =>
    this.router.lastSuccessfulNavigation()?.finalUrl?.toString(),
  );
}

/** The routes of admin.ts, without canActivate unless `guarded`, and a page to start on. */
export function demoRoutes(guarded: boolean): Routes {
  return [
    { path: '', component: HomePage },
    ...adminRoutes.map(({ path, component, canActivate }) =>
      guarded ? { path, component, canActivate } : { path, component },
    ),
  ];
}

export interface Check {
  readonly what: string;
  readonly passes: boolean;
  readonly instead: string;
}

/** Calls the guard by itself, then visits /admin, both signed out. */
export async function check(app: ApplicationRef): Promise<Check[]> {
  const router = app.injector.get(Router);
  const alone = String(runInInjectionContext(app.injector, signedInOnly));
  await router.navigateByUrl('/admin');
  return [
    { what: 'The guard alone answers /sign-in', passes: alone === '/sign-in', instead: alone },
    {
      what: 'A visit to /admin ends on /sign-in',
      passes: router.url === '/sign-in',
      instead: router.url,
    },
  ];
}
