// What "In depth" says about Angular, checked against the installed version.
import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  CanActivateFn,
  provideRouter,
  RedirectCommand,
  Router,
  RouterOutlet,
  Routes,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

@Component({ template: 'page' })
class Page {}

@Component({ template: 'other' })
class Other {}

@Component({ imports: [RouterOutlet], template: '<router-outlet />' })
class Layout {}

let log: string[];

const note =
  (name: string): CanActivateFn =>
  () => {
    log.push(name);
    return true;
  };

async function start(routes: Routes, url = '/') {
  TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  const harness = await RouterTestingHarness.create(url);
  return { harness, router: TestBed.inject(Router) };
}

const home = { path: '', component: Page };

describe('Stop or redirect a visit: in depth', () => {
  beforeEach(() => (log = []));

  it('all guards of a route start, and the first in the array wins, not the fastest', async () => {
    const later =
      (name: string, after: number, url: string): CanActivateFn =>
      async () => {
        const router = inject(Router);
        log.push(`${name} started`);
        await new Promise((resolve) => setTimeout(resolve, after));
        log.push(`${name} answered`);
        return router.parseUrl(url);
      };
    const { router } = await start([
      home,
      { path: 'a', component: Page },
      { path: 'b', component: Page },
      {
        path: 'admin',
        component: Page,
        canActivate: [later('slow', 20, '/a'), later('fast', 0, '/b')],
      },
    ]);

    await router.navigateByUrl('/admin');

    expect(log.slice(0, 2)).toEqual(['slow started', 'fast started']);
    expect(log[2]).toBe('fast answered');
    expect(router.url).toBe('/a');
  });

  it('a parent’s canActivate does not run again between its children', async () => {
    const { harness } = await start(
      [
        {
          path: 'admin',
          component: Layout,
          canActivate: [note('parent')],
          canActivateChild: [note('child')],
          children: [
            { path: 'a', component: Page },
            { path: 'b', component: Page },
          ],
        },
      ],
      '/admin/a',
    );

    await harness.navigateByUrl('/admin/b');

    expect(log).toEqual(['parent', 'child', 'child']);
  });

  it('on a new parameter both guards run again, although the component stays', async () => {
    const { harness } = await start(
      [
        {
          path: 'users/:id',
          component: Page,
          canActivate: [note('activate')],
          canDeactivate: [note('deactivate')],
        },
      ],
      '/users/1',
    );
    const page = harness.routeDebugElement!.componentInstance;
    log = [];

    await harness.navigateByUrl('/users/2');

    expect(log).toEqual(['deactivate', 'activate']);
    expect(harness.routeDebugElement!.componentInstance).toBe(page);
  });

  it('false cancels and leaves you where you were', async () => {
    const { router } = await start([
      home,
      { path: 'a', component: Page, canActivate: [() => false] },
    ]);

    expect(await router.navigateByUrl('/a')).toBe(false);
    expect(router.url).toBe('/');
  });

  it('a RedirectCommand redirects with its own navigation options', async () => {
    const { router } = await start([
      home,
      { path: 'login', component: Page },
      {
        path: 'a',
        component: Page,
        canActivate: [
          () =>
            new RedirectCommand(inject(Router).parseUrl('/login'), {
              info: 'from a',
            }),
        ],
      },
    ]);
    const infos: unknown[] = [];
    router.events.subscribe(() => infos.push(router.currentNavigation()?.extras.info));

    await router.navigateByUrl('/a');

    expect(router.url).toBe('/login');
    expect(infos).toContain('from a');
  });

  it('a canMatch that says false lets a later route with the same path answer', async () => {
    const { harness } = await start(
      [
        { path: 'start', component: Page, canMatch: [() => false] },
        { path: 'start', component: Other },
      ],
      '/start',
    );

    expect(harness.routeNativeElement?.textContent).toBe('other');
  });
});
