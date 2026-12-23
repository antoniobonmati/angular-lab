import { Location, LocationStrategy } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Router,
  RouterFeatures,
  RouterStateSnapshot,
  UrlTree,
  withRouterConfig,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { MemoryLocation } from '../../lesson/demo-router/memory-location';
import { Progress } from '../../progress';
import { LeaveWithoutLosingChanges } from './leave-without-losing-changes';

const slug = 'leave-without-losing-changes';

async function render() {
  const fixture = TestBed.createComponent(LeaveWithoutLosingChanges);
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
    text: () => host.querySelector<HTMLTextAreaElement>('.demo textarea')?.value,
    question: () => host.querySelector('.demo .question') !== null,
    /** Clicks in the demo and waits for what it leads to. */
    demo: async (selector: string, until: () => unknown) => {
      await click(`.demo ${selector}`);
      await vi.waitFor(() => expect(until()).toBeTruthy());
    },
  };
}

async function open() {
  const lesson = await render();
  await vi.waitFor(() => expect(lesson.text()).toBe('Milk'));
  return lesson;
}

describe('Leave without losing changes', () => {
  afterEach(() => localStorage.clear());

  it('opens a note of 1 line and asks for a prediction before it runs', async () => {
    const lesson = await open();

    expect(lesson.address()).toBe('/shopping');
    expect(lesson.inert()).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('loses the 2 new lines without a guard', async () => {
    const lesson = await open();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It is 1.');
    expect([lesson.text(), lesson.address()]).toEqual(['Milk', '/shopping']);
    expect(lesson.inert()).toBe(false);
  });

  it('keeps them when the guard asks and the visitor stays', async () => {
    const before = window.location.href;
    const lesson = await open();
    await lesson.toggle();
    await vi.waitFor(() => expect(lesson.text()).toBe('Milk'));
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect([lesson.text(), lesson.address()]).toEqual(['Milk\nEggs\nTea', '/shopping']);
    expect(lesson.question()).toBe(false);
    expect(window.location.href).toBe(before);

    // The visitor tries again, and this time leaves.
    await lesson.demo('[data-go="notes"]', lesson.question);
    await lesson.demo('.leave', () => lesson.address() === '/notes');
    await lesson.demo('[data-go="shopping"]', () => lesson.text() === 'Milk');
  });

  it('does not ask after Save', async () => {
    const lesson = await open();
    await lesson.toggle();
    await vi.waitFor(() => expect(lesson.text()).toBe('Milk'));
    await lesson.predict(3);
    await lesson.run();

    await lesson.click('.demo .save');
    await lesson.demo('[data-go="notes"]', () => lesson.address() === '/notes');
    expect(lesson.question()).toBe(false);
    await lesson.demo('[data-go="shopping"]', () => lesson.text() === 'Milk\nEggs\nTea');
  });

  it('asks for a new prediction, with a fresh demo, when the switch changes', async () => {
    const lesson = await open();
    await lesson.predict(1);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    await vi.waitFor(() => expect(lesson.text()).toBe('Milk'));
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await vi.waitFor(() => expect(lesson.text()).toBe('Milk'));
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about canDeactivate.
describe('Leave without losing changes: the claims', () => {
  @Component({ template: 'note' })
  class Note {}

  async function setUp(...features: RouterFeatures[]) {
    const guard: { asked: number; answer: boolean | UrlTree } = { asked: 0, answer: true };
    TestBed.configureTestingModule({
      providers: [
        { provide: LocationStrategy, useValue: new MemoryLocation('/', '') },
        provideRouter(
          [
            { path: 'list', component: Note },
            {
              path: 'note/:id',
              component: Note,
              canDeactivate: [
                (_note: unknown, _now: unknown, _state: unknown, next: RouterStateSnapshot) => {
                  guard.asked++;
                  // Let through the address that the guard itself redirects to.
                  return String(guard.answer) === next.url || guard.answer;
                },
              ],
            },
          ],
          ...features,
        ),
      ],
    });
    const harness = await RouterTestingHarness.create();
    TestBed.inject(Router).initialNavigation();
    return { guard, harness, router: TestBed.inject(Router), location: TestBed.inject(Location) };
  }

  const settled = () => new Promise((resolve) => setTimeout(resolve, 20));

  it('asks for a new id, though the component stays, and not for a new query', async () => {
    const { guard, harness } = await setUp();
    const first = await harness.navigateByUrl('/note/1', Note);
    await harness.navigateByUrl('/note/1?tab=2');
    expect(guard.asked).toBe(0);

    const second = await harness.navigateByUrl('/note/2', Note);

    expect(guard.asked).toBe(1);
    expect(second).toBe(first);
  });

  it('sends the visitor elsewhere when the guard answers with a UrlTree', async () => {
    const { guard, harness, router } = await setUp();
    await harness.navigateByUrl('/note/1');
    guard.answer = router.parseUrl('/list?from=guard');

    await router.navigateByUrl('/note/2');
    await settled();

    // The redirect leaves the note too, so the guard is asked about it as well.
    expect([router.url, guard.asked]).toEqual(['/list?from=guard', 2]);
  });

  it('asks on Back, and by default writes over the entry that Back went to', async () => {
    const { guard, harness, router, location } = await setUp();
    await harness.navigateByUrl('/list');
    await harness.navigateByUrl('/note/1');
    guard.answer = false;

    location.back();
    await settled();

    expect(guard.asked).toBe(1);
    expect([router.url, location.path()]).toEqual(['/note/1', '/note/1']);
    location.forward();
    await settled();
    location.back();
    await settled();
    expect(location.path()).toBe('/note/1');
  });

  it('moves forward again after Back with canceledNavigationResolution computed', async () => {
    const { guard, harness, router, location } = await setUp(
      withRouterConfig({ canceledNavigationResolution: 'computed' }),
    );
    await harness.navigateByUrl('/list');
    await harness.navigateByUrl('/note/1');
    guard.answer = false;

    location.back();
    await settled();
    expect([router.url, location.path()]).toEqual(['/note/1', '/note/1']);

    // The list is still behind.
    guard.answer = true;
    location.back();
    await settled();
    expect(location.path()).toBe('/list');
  });
});
