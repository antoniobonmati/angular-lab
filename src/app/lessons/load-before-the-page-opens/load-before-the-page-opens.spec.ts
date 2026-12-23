import { provideHttpClient, withInterceptors, HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationError, provideRouter, RedirectCommand, Router, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { catchError, of } from 'rxjs';
import { demoApi } from '../../demo-api/demo-api';
import { Progress } from '../../progress';
import { LoadBeforeThePageOpens } from './load-before-the-page-opens';

const slug = 'load-before-the-page-opens';

async function render() {
  const fixture = TestBed.createComponent(LoadBeforeThePageOpens);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () =>
    host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const address = () => host.querySelector('.demo code')?.textContent;
  return {
    host,
    click,
    verdict,
    address,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    /** Presses Run and waits for the answer: the demo's router works in its own time. */
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''), { timeout: 4000 });
    },
    inert: () => host.querySelector('.demo')?.hasAttribute('inert'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    books: () => host.querySelectorAll('.demo .books li').length,
    ready: () => host.querySelector('.demo .page') !== null,
  };
}

async function open() {
  const lesson = await render();
  await vi.waitFor(() => expect(lesson.ready()).toBe(true));
  return lesson;
}

describe('Load before the page opens', () => {
  afterEach(() => localStorage.clear());

  it('opens on the start page and asks for a prediction before it runs', async () => {
    const lesson = await open();

    expect([lesson.address(), lesson.books()]).toEqual(['/', 0]);
    expect(lesson.inert()).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(4);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('opens an empty page first when the page loads its own books', async () => {
    const lesson = await open();
    await lesson.predict(4);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 4. It is 0.');
    expect(lesson.address()).toBe('/books');
    expect(lesson.inert()).toBe(false);
    await vi.waitFor(() => expect(lesson.books()).toBe(4), { timeout: 3000 });
  });

  it('opens a full page when the route resolves the books first', async () => {
    const before = window.location.href;
    const lesson = await open();
    await lesson.toggle();
    await vi.waitFor(() => expect(lesson.ready()).toBe(true));
    await lesson.predict(4);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 4.');
    expect([lesson.address(), lesson.books()]).toEqual(['/books', 4]);
    expect(window.location.href).toBe(before);
  });

  it('asks for a new prediction, with a fresh demo, when the switch changes', async () => {
    const lesson = await open();
    await lesson.predict(0);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    await vi.waitFor(() => expect([lesson.address(), lesson.books()]).toEqual(['/', 0]));
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await vi.waitFor(() => expect(lesson.ready()).toBe(true));
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about resolvers.
describe('Load before the page opens: the claims', () => {
  @Component({ template: 'page' })
  class Page {}

  async function harness(routes: Routes) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '', component: Page }, ...routes]),
        provideHttpClient(withInterceptors([demoApi])),
      ],
    });
    const harness = await RouterTestingHarness.create('/');
    return { harness, router: TestBed.inject(Router) };
  }

  const failing = () => inject(HttpClient).get('/api/books?error=500');

  it('stays on the old page, with a NavigationError, when a resolver fails', async () => {
    const { router } = await harness([
      { path: 'books', component: Page, resolve: { books: failing } },
    ]);
    const errors: unknown[] = [];
    router.events.subscribe((event) => event instanceof NavigationError && errors.push(event));

    await expect(router.navigateByUrl('/books')).rejects.toThrow();

    expect(errors).toHaveLength(1);
    expect(router.url).toBe('/');
  });

  it('goes elsewhere when the resolver returns a RedirectCommand', async () => {
    const { router } = await harness([
      { path: 'offline', component: Page },
      {
        path: 'books',
        component: Page,
        resolve: {
          books: () => {
            const router = inject(Router);
            return failing().pipe(
              catchError(() => of(new RedirectCommand(router.parseUrl('/offline')))),
            );
          },
        },
      },
    ]);

    await router.navigateByUrl('/books');

    expect(router.url).toBe('/offline');
  });

  it('takes the first value, and runs again for a new id but not for a new query', async () => {
    let runs = 0;
    const { harness: page, router } = await harness([
      { path: 'books/:id', component: Page, resolve: { book: () => of(++runs, 99) } },
    ]);
    await page.navigateByUrl('/books/1');
    expect(router.routerState.snapshot.root.firstChild?.data['book']).toBe(1);

    await page.navigateByUrl('/books/1?tab=notes');
    expect(runs).toBe(1);

    await page.navigateByUrl('/books/2');
    expect(runs).toBe(2);
  });

  it('says in currentNavigation() that a page is on its way', async () => {
    let arrive!: () => void;
    const { router } = await harness([
      {
        path: 'books',
        component: Page,
        resolve: { books: () => new Promise<void>((resolve) => (arrive = resolve)) },
      },
    ]);
    const done = router.navigateByUrl('/books');
    await vi.waitFor(() => expect(arrive).toBeDefined());
    expect(router.currentNavigation()).not.toBeNull();
    expect(router.url).toBe('/');

    arrive();
    await done;

    expect(router.currentNavigation()).toBeNull();
  });
});
