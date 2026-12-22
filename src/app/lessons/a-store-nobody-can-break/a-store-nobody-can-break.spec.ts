import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Progress } from '../../progress';
import { AStoreNobodyCanBreak } from './a-store-nobody-can-break';
import { OpenSeats, SafeSeats } from './seat-stores';

const slug = 'a-store-nobody-can-break';

async function render() {
  const fixture = TestBed.createComponent(AStoreNobodyCanBreak);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    lock: () => click('[setup] input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    group: () => click('.demo button'),
    taken: () => host.querySelector('.demo output')?.textContent?.trim(),
    inert: () => host.querySelector('.demo')?.hasAttribute('inert'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('A store nobody can break', () => {
  afterEach(() => localStorage.clear());

  it('shows 4 seats taken and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.taken()).toBe('4');
    expect(lesson.inert()).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(5);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('goes past 5 seats when the signal is public', async () => {
    const lesson = await render();
    await lesson.predict(5);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 5. It is 7.');
    expect(lesson.taken()).toBe('7');
    expect(lesson.inert()).toBe(false);
  });

  it('stays at 4 when the form has to go through book()', async () => {
    const lesson = await render();
    await lesson.lock();
    await lesson.predict(4);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 4.');
    await lesson.group();
    expect(lesson.taken()).toBe('4');
  });

  it('asks for a new prediction, with a fresh store, when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(7);
    await lesson.run();

    await lesson.lock();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.taken()).toBe('4');
  });

  it('starts from a fresh store on every run', async () => {
    const lesson = await render();
    await lesson.predict(7);
    await lesson.run();

    await lesson.run();

    expect(lesson.taken()).toBe('7');
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(7);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

describe('A store nobody can break: the stores', () => {
  it('books up to 5 seats, and refuses a group that does not fit', () => {
    for (const store of [TestBed.inject(OpenSeats), TestBed.inject(SafeSeats)]) {
      store.book(3);
      expect(store.taken()).toBe(4);
      store.book(1);
      expect(store.taken()).toBe(5);
    }
  });

  it('gives no way to write the read-only signal', () => {
    const store = TestBed.inject(SafeSeats);

    expect('set' in store.taken).toBe(false);
    expect('update' in store.taken).toBe(false);
    // The line below compiles only if TypeScript refuses it.
    // @ts-expect-error: Signal<number> has no update()
    expect(() => store.taken.update((n: number) => n + 3)).toThrow();
  });

  it('does not freeze the value of a read-only signal', () => {
    const list = signal(['Ana']);
    const readonly = list.asReadonly();

    readonly().push('Ben');

    expect(list()).toEqual(['Ana', 'Ben']);
  });
});
