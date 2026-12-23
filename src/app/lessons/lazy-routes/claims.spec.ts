// What "In depth" says about Angular, checked against the installed version.
import { Component, Service, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  PreloadingStrategy,
  provideRouter,
  Route,
  Router,
  RouterPreloader,
  withPreloading,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Observable, of } from 'rxjs';

@Component({ template: 'home' })
class Home {}

@Component({ template: 'slow' })
class Slow {}

async function start(loadComponent: () => Promise<Type<unknown> | { default: Type<unknown> }>) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: '', component: Home },
        { path: 'slow', loadComponent },
      ]),
    ],
  });
  const harness = await RouterTestingHarness.create('/');
  return { harness, router: TestBed.inject(Router) };
}

describe('Lazy routes: in depth', () => {
  it('the old page and address stay until the code has arrived', async () => {
    let arrive!: (component: Type<unknown>) => void;
    const loading = new Promise<Type<unknown>>((resolve) => (arrive = resolve));
    const { harness, router } = await start(() => loading);

    const done = router.navigateByUrl('/slow');
    await new Promise((resolve) => setTimeout(resolve));

    expect(router.url).toBe('/');
    expect(harness.routeNativeElement?.textContent).toBe('home');
    expect(router.currentNavigation()?.finalUrl?.toString()).toBe('/slow');

    arrive(Slow);
    await done;
    await harness.fixture.whenStable();

    expect(router.url).toBe('/slow');
    expect(router.currentNavigation()).toBeNull();
    expect(harness.routeNativeElement?.textContent).toBe('slow');
  });

  it('after a failed load, the next visit calls the loader again', async () => {
    let calls = 0;
    const { router } = await start(() =>
      ++calls === 1 ? Promise.reject(new Error('offline')) : Promise.resolve(Slow),
    );

    await expect(router.navigateByUrl('/slow')).rejects.toThrowError('offline');
    expect(router.url).toBe('/');

    expect(await router.navigateByUrl('/slow')).toBe(true);
    expect(calls).toBe(2);
  });

  it('a default export needs no then()', async () => {
    const { harness } = await start(() => Promise.resolve({ default: Slow }));

    await harness.navigateByUrl('/slow');

    expect(harness.routeNativeElement?.textContent).toBe('slow');
  });
});

describe('Lazy routes: a preloading strategy', () => {
  it('loads only the routes it chooses', async () => {
    const calls: string[] = [];
    const page = (name: string) => () => {
      calls.push(name);
      return Promise.resolve(Slow);
    };

    @Service()
    class PreloadMarked implements PreloadingStrategy {
      preload(route: Route, load: () => Observable<unknown>) {
        return route.data?.['preload'] ? load() : of(null);
      }
    }
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: '', component: Home },
            { path: 'a', loadComponent: page('a'), data: { preload: true } },
            { path: 'b', loadComponent: page('b') },
          ],
          withPreloading(PreloadMarked),
        ),
      ],
    });
    TestBed.inject(RouterPreloader).setUpPreloading();
    const harness = await RouterTestingHarness.create('/');
    await harness.fixture.whenStable();

    expect(calls).toEqual(['a']);
  });
});
