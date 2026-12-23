import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, RouterOutlet, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Progress } from '../../progress';
import { ALayoutThatStays } from './a-layout-that-stays';

const slug = 'a-layout-that-stays';

async function render() {
  const fixture = TestBed.createComponent(ALayoutThatStays);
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
    menu: () => host.querySelector('.demo output')?.textContent?.trim(),
    note: () => host.querySelector<HTMLInputElement>('.demo input')?.value,
    current: () => host.querySelector('.demo [aria-current="page"]')?.textContent?.trim(),
  };
}

async function open() {
  const lesson = await render();
  // The router draws the page first, and then sets the address and the current link.
  await vi.waitFor(() =>
    expect([lesson.menu(), lesson.address(), lesson.current()]).toEqual(['1', '/orders', 'Orders']),
  );
  return lesson;
}

describe('A layout that stays', () => {
  afterEach(() => localStorage.clear());

  it('opens on the orders, with menu number 1, and asks for a prediction', async () => {
    const lesson = await open();

    expect([lesson.address(), lesson.current()]).toEqual(['/orders', 'Orders']);
    expect(lesson.inert()).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('builds a menu for every page, and loses the note, when each page has its own', async () => {
    const lesson = await open();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It is 3.');
    expect([lesson.menu(), lesson.note(), lesson.address()]).toEqual(['3', '', '/orders']);
    expect(lesson.inert()).toBe(false);
  });

  it('keeps the one menu, and the note, in a layout route', async () => {
    const before = window.location.href;
    const lesson = await open();
    await lesson.toggle();
    await vi.waitFor(() => expect(lesson.menu()).toBe('1'));
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect([lesson.menu(), lesson.note(), lesson.address()]).toEqual(['1', 'Call Ana', '/orders']);
    expect(window.location.href).toBe(before);
  });

  it('asks for a new prediction, with a fresh demo, when the switch changes', async () => {
    const lesson = await open();
    await lesson.predict(3);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    await vi.waitFor(() => expect([lesson.menu(), lesson.note()]).toEqual(['1', '']));
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await vi.waitFor(() => expect(lesson.menu()).toBe('1'));
    await lesson.predict(3);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about layout routes.
describe('A layout that stays: the claims', () => {
  @Component({ template: 'order {{ id() }}' })
  class Order {
    static built = 0;
    readonly id = input.required<string>();
    constructor() {
      Order.built++;
    }
  }

  it('adds nothing to the address with an empty path, and keeps a page for a new id', async () => {
    @Component({ imports: [RouterOutlet], template: '<router-outlet />' })
    class Layout {}
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ path: '', component: Layout, children: [{ path: 'orders/:id', component: Order }] }],
          withComponentInputBinding(),
        ),
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/orders/1', Layout);
    expect(Order.built).toBe(1);

    await harness.navigateByUrl('/orders/2');

    expect(Order.built).toBe(1);
  });
});
