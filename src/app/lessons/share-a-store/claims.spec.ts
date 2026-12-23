// What "In depth" says about Angular, checked against the installed version.
import { Component, inject, Service } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Routes, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

@Service({ autoProvided: false })
class Store {}

let seen: Store[];

@Component({ template: 'page' })
class Page {
  constructor() {
    seen.push(inject(Store));
  }
}

@Component({ template: 'empty' })
class Empty {}

async function start(routes: Routes, url: string) {
  TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  return RouterTestingHarness.create(url);
}

describe('Share a store: in depth', () => {
  beforeEach(() => (seen = []));

  it('every route under the parent gets its store, however deep; a sibling gets none', async () => {
    const harness = await start(
      [
        {
          path: 'shop',
          providers: [Store],
          children: [
            { path: 'a', component: Page },
            { path: 'deep', children: [{ path: 'b', component: Page }] },
          ],
        },
        { path: 'outside', component: Page },
      ],
      '/shop/a',
    );

    await harness.navigateByUrl('/shop/deep/b');
    expect(seen[1]).toBe(seen[0]);
    await expect(harness.navigateByUrl('/outside')).rejects.toThrowError(/NG0201/);
  });

  it('a layout on the parent route cannot see a child route’s store', async () => {
    @Component({ imports: [RouterOutlet], template: '<router-outlet />' })
    class Layout {
      readonly store = inject(Store);
    }

    await expect(
      start(
        [
          {
            path: 'shop',
            component: Layout,
            children: [{ path: 'a', component: Page, providers: [Store] }],
          },
        ],
        '/shop/a',
      ),
    ).rejects.toThrowError(/NG0201/);
  });

  it('provided by the layout component instead, leaving the shop starts a new store', async () => {
    @Component({ imports: [RouterOutlet], providers: [Store], template: '<router-outlet />' })
    class Layout {}

    const harness = await start(
      [
        {
          path: 'shop',
          component: Layout,
          children: [
            { path: 'a', component: Page },
            { path: 'b', component: Page },
          ],
        },
        { path: 'away', component: Empty },
      ],
      '/shop/a',
    );
    await harness.navigateByUrl('/shop/b');
    await harness.navigateByUrl('/away');
    await harness.navigateByUrl('/shop/a');

    expect(seen.length).toBe(3);
    expect(seen[1]).toBe(seen[0]);
    expect(seen[2]).not.toBe(seen[0]);
  });

  it('a route’s providers reach lazily loaded children too', async () => {
    const harness = await start(
      [
        {
          path: 'shop',
          providers: [Store],
          loadChildren: () =>
            Promise.resolve([
              { path: 'a', component: Page },
              { path: 'b', component: Page },
            ]),
        },
      ],
      '/shop/a',
    );
    await harness.navigateByUrl('/shop/b');

    expect(seen[1]).toBe(seen[0]);
  });
});
