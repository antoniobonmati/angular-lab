import { Component, input, numberAttribute } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Progress } from '../../progress';
import { KeepFiltersInTheUrl } from './keep-filters-in-the-url';

const slug = 'keep-filters-in-the-url';

async function render() {
  const fixture = TestBed.createComponent(KeepFiltersInTheUrl);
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
  };
}

async function open() {
  const lesson = await render();
  await vi.waitFor(() => expect(lesson.books()).toBe(5));
  return lesson;
}

describe('Keep filters in the URL', () => {
  afterEach(() => localStorage.clear());

  it('shows 5 books and asks for a prediction before it runs', async () => {
    const lesson = await open();

    expect(lesson.address()).toBe('/');
    expect(lesson.inert()).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('forgets the filter after Back when it is a signal in the component', async () => {
    const lesson = await open();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 2. It is 5.');
    expect([lesson.books(), lesson.address()]).toEqual([5, '/']);
    expect(lesson.inert()).toBe(false);
  });

  it('keeps the filter after Back when it is in the URL, without moving the page', async () => {
    const before = window.location.href;
    const push = vi.spyOn(window.history, 'pushState');
    const replace = vi.spyOn(window.history, 'replaceState');
    const lesson = await open();
    await lesson.toggle();
    await vi.waitFor(() => expect(lesson.books()).toBe(5));
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect([lesson.books(), lesson.address()]).toEqual([2, '/?topic=history']);
    expect(window.location.href).toBe(before);
    expect(push).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });

  it('asks for a new prediction, with a fresh demo, when the switch changes', async () => {
    const lesson = await open();
    await lesson.toggle();
    await lesson.predict(2);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    await vi.waitFor(() => expect([lesson.books(), lesson.address()]).toEqual([5, '/']));
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await vi.waitFor(() => expect(lesson.books()).toBe(5));
    await lesson.predict(5);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about query parameters.
describe('Keep filters in the URL: the claims', () => {
  @Component({ template: '{{ topic() }}' })
  class List {
    static built = 0;
    readonly topic = input('all');
    readonly page = input(1, { transform: (value: unknown) => numberAttribute(value, 1) });
    constructor() {
      List.built++;
    }
  }

  async function harness() {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'books', component: List }], withComponentInputBinding())],
    });
    return RouterTestingHarness.create();
  }

  it('binds undefined for a missing parameter, over the default of the input', async () => {
    const list = await (await harness()).navigateByUrl('/books', List);

    expect(list.topic()).toBeUndefined();
    expect(list.page()).toBe(1);
  });

  it('gives text, and keeps the component when only the query changes', async () => {
    const router = await harness();
    const before = List.built;
    const first = await router.navigateByUrl('/books?topic=history&page=2', List);
    expect([first.topic(), first.page()]).toEqual(['history', 2]);

    const second = await router.navigateByUrl('/books?topic=cooking', List);

    expect(second).toBe(first);
    expect(List.built).toBe(before + 1);
    expect(second.topic()).toBe('cooking');
  });

  it('merges parameters when asked, and drops one that is null', async () => {
    await (await harness()).navigateByUrl('/books?page=2');
    const router = TestBed.inject(Router);

    await router.navigate([], { queryParams: { topic: 'history' }, queryParamsHandling: 'merge' });
    expect(router.url).toBe('/books?page=2&topic=history');

    await router.navigate([], { queryParams: { topic: null }, queryParamsHandling: 'merge' });
    expect(router.url).toBe('/books?page=2');
  });
});
