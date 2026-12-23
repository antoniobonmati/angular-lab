import { signal } from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { TestBed } from '@angular/core/testing';
import { DemoBooks } from '../../demo-api/demo-api';
import { Progress } from '../../progress';
import { WhatHappensAfterSubmit } from './what-happens-after-submit';

const slug = 'what-happens-after-submit';

async function render() {
  const fixture = TestBed.createComponent(WhatHappensAfterSubmit);
  fixture.componentRef.setInput('slug', slug);
  const settle = async (ms = 0) => {
    await vi.advanceTimersByTimeAsync(ms);
    fixture.detectChanges();
  };
  await settle();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await settle();
  };
  const field = (id: string) => host.querySelector<HTMLInputElement>(`.demo #${id}`)!;
  const fire = async (id: string, event: 'input' | 'blur', value?: string) => {
    if (value !== undefined) field(id).value = value;
    field(id).dispatchEvent(new Event(event));
    await settle();
  };
  return {
    settle,
    saved: () => host.querySelector('.demo output')?.textContent?.trim(),
    button: () => host.querySelector('.demo button[type="submit"]')?.textContent?.trim(),
    waiting: () => host.querySelector('.stage-status')?.textContent?.trim(),
    host,
    click,
    field,
    type: (id: string, value: string) => fire(id, 'input', value),
    leave: (id: string) => fire(id, 'blur'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: () => click('.run'),
    errors: () => [...host.querySelectorAll('.demo .error')].map((e) => e.textContent?.trim()),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('What happens after Submit?', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows an empty form and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.saved()).toBe('0');
    expect(lesson.host.querySelector('.demo')?.hasAttribute('inert')).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
  });

  it('saves 3 books when a plain handler sends on every press', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();
    expect([lesson.saved(), lesson.waiting(), lesson.verdict()]).toEqual([
      '0',
      'The server is working…',
      '',
    ]);
    await lesson.settle(1000);

    expect(lesson.verdict()).toContain('You said 1. It is 3.');
    expect([lesson.saved(), lesson.waiting()]).toEqual(['3', '']);
  });

  it('saves 1 book, and says it is sending, when Signal Forms submits', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();
    expect(lesson.button()).toBe('Sending…');
    await lesson.settle(1000);

    expect(lesson.verdict()).toContain('Right: 1.');
    expect([lesson.saved(), lesson.button()]).toEqual(['1', 'Add book']);
    // Once the server has answered, the next press sends again.
    await lesson.click('.demo button[type="submit"]');
    await lesson.settle(1000);
    expect(lesson.saved()).toBe('2');
  });

  it('sends nothing, and focuses the first wrong field, when the form is empty', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);
    await lesson.run();
    await lesson.settle(1000);
    await lesson.type('book-title', '');

    await lesson.click('.demo button[type="submit"]');
    await lesson.settle(1000);

    expect(lesson.saved()).toBe('1');
    expect(lesson.errors()).toEqual(['Enter a title.']);
    expect(document.activeElement).toBe(lesson.field('book-title'));
  });

  it('adds its books to a server of its own, not to the one other lessons read', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(1000);

    const books = TestBed.inject(DemoBooks).answer('GET', new URL('http://demo/api/books'), null);
    expect(books.body).toHaveLength(4);
  });

  it('drops the answer of a run that the switch cancelled', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.toggle();
    await lesson.settle(1000);

    expect(lesson.verdict()).toBe('');
    expect([lesson.saved(), lesson.waiting()]).toEqual(['0', '']);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();
    await lesson.settle(1000);

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about submit().
describe('What happens after Submit?: the claims', () => {
  const make = () => {
    const model = signal({ title: 'Dune' });
    return { model, fields: TestBed.runInInjectionContext(() => form(model)) };
  };

  it('ignores a submit while one is running', async () => {
    const { fields } = make();
    let calls = 0;
    let answer!: () => void;
    const action = () => {
      calls++;
      return new Promise<void>((resolve) => (answer = resolve));
    };

    const first = submit(fields, action);
    expect(fields().submitting()).toBe(true);
    const second = submit(fields, action);
    await expect(second).resolves.toBe(false);
    answer();

    await expect(first).resolves.toBe(true);
    expect([calls, fields().submitting()]).toEqual([1, false]);
  });

  it('puts a returned error on the form, until the value changes', async () => {
    const { model, fields } = make();

    const ok = await submit(fields, async () => ({ kind: 'server', message: 'Try again.' }));

    expect(ok).toBe(false);
    expect(
      fields()
        .errors()
        .map((error) => error.message),
    ).toEqual(['Try again.']);
    expect(model().title).toBe('Dune');
    fields.title().value.set('Emma');
    expect(fields().errors()).toEqual([]);
  });

  it('leaves submitting() false when the action throws, and passes the error on', async () => {
    const { fields } = make();

    await expect(submit(fields, () => Promise.reject(new Error('offline')))).rejects.toThrow(
      'offline',
    );

    expect(fields().submitting()).toBe(false);
  });

  it('forgets touched, and takes a new value, on reset()', () => {
    const { model, fields } = make();
    fields().markAsTouched();

    fields().reset({ title: '' });

    expect([model().title, fields.title().touched()]).toEqual(['', false]);
  });
});
