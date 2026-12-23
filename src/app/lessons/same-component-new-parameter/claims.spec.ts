// What "In depth" says about Angular, checked against the installed version.
import { Component, inject, input, OnInit } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  provideRouter,
  Router,
  Routes,
  withComponentInputBinding,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

let log: string[];

@Component({ template: 'page' })
class Page implements OnInit {
  readonly id = input.required<string>();
  readonly sort = input<string>();
  readonly route = inject(ActivatedRoute);

  constructor() {
    // Read in a method: written directly here, the compiler refuses it (NG8118).
    this.readEarly();
  }

  private readEarly(): void {
    try {
      this.id();
    } catch (error) {
      log.push(String(error).match(/NG0950/)?.[0] ?? String(error));
    }
  }

  ngOnInit(): void {
    log.push(`ngOnInit: ${this.id()}`);
  }
}

async function start(url: string, routes: Routes = [{ path: 'books/:id', component: Page }]) {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding())],
  });
  const harness = await RouterTestingHarness.create(url);
  const page = () => harness.routeDebugElement!.componentInstance as Page;
  return { harness, page };
}

describe('Same component, new parameter: in depth', () => {
  beforeEach(() => (log = []));

  it('route.snapshot read later is current; only a copy of it is old', async () => {
    const { harness, page } = await start('/books/1');
    const copied = page().route.snapshot;

    await harness.navigateByUrl('/books/2');

    expect(copied.paramMap.get('id')).toBe('1');
    expect(page().route.snapshot.paramMap.get('id')).toBe('2');
  });

  it('the input is set after the constructor and before ngOnInit', async () => {
    await start('/books/1');

    expect(log).toEqual(['NG0950', 'ngOnInit: 1']);
  });

  it('two routes with the same component do not share an instance', async () => {
    const { harness, page } = await start('/books/1', [
      { path: 'books/:id', component: Page },
      { path: 'drafts/:id', component: Page },
    ]);
    const first = page();

    await harness.navigateByUrl('/drafts/1');

    expect(page()).not.toBe(first);
  });

  it('a query parameter updates its input, and is undefined once removed', async () => {
    const { harness, page } = await start('/books/1?sort=title');
    const first = page();
    expect(first.sort()).toBe('title');

    await harness.navigateByUrl('/books/1');

    expect(page()).toBe(first);
    expect(first.sort()).toBeUndefined();
  });

  it('the same address again is ignored', async () => {
    await start('/books/1');

    expect(await TestBed.inject(Router).navigateByUrl('/books/1')).toBe(false);
    expect(log.length).toBe(2);
  });
});
