import { signal } from '@angular/core';
import { debounce, form } from '@angular/forms/signals';
import { debounceTime, distinctUntilChanged, filter, map, Subject } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { MapFilterWait } from './map-filter-wait';

const slug = 'map-filter-wait';

async function render() {
  const fixture = TestBed.createComponent(MapFilterWait);
  fixture.componentRef.setInput('slug', slug);
  const host: HTMLElement = fixture.nativeElement;
  const settle = async (ms = 0) => {
    await vi.advanceTimersByTimeAsync(ms);
    fixture.detectChanges();
  };
  await settle();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await settle();
  };
  return {
    host,
    settle,
    click,
    toggle: () => click('[setup] input[type="checkbox"]'),
    count: () => host.querySelector('.demo output')?.textContent?.trim(),
    searches: () => [...host.querySelectorAll('.demo li')].map((li) => li.textContent?.trim()),
    box: () => host.querySelector<HTMLInputElement>('.demo input')!,
    type: async (text: string) => {
      const box = host.querySelector<HTMLInputElement>('.demo input')!;
      box.value = text;
      box.dispatchEvent(new Event('input'));
      await settle();
    },
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    waiting: () => host.querySelector('.stage-status')?.textContent?.trim(),
    inert: () => host.querySelector('.demo')?.hasAttribute('inert'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

const line = (word: string) => `Search for “${word}”`;

describe('Map, filter, wait', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows an empty box and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect([lesson.box().value, lesson.count()]).toEqual(['', '0']);
    expect(lesson.host.querySelector(`label[for="${lesson.box().id}"]`)).not.toBeNull();
    expect(lesson.inert()).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
  });

  it('starts 4 searches when every letter searches', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();
    expect([lesson.waiting(), lesson.verdict()]).toEqual(['Typing…', '']);
    await lesson.settle(900);

    expect(lesson.verdict()).toContain('You said 1. It is 4.');
    expect(lesson.searches()).toEqual(['e', 'em', 'emm', 'emma'].map(line));
    expect([lesson.box().value, lesson.count(), lesson.waiting()]).toEqual(['emma', '4', '']);
    expect(lesson.inert()).toBe(false);
  });

  it('starts 1 search when the letters are cleaned up and waited for', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();
    await lesson.settle(900);

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.searches()).toEqual([line('emma')]);

    // What the visitor types next: spaces and capitals are not a new word, one letter is too few.
    for (const text of [' Emma ', 'e']) {
      await lesson.type(text);
      await lesson.settle(300);
    }
    expect(lesson.searches()).toEqual([line('emma')]);
    await lesson.type('  Dracula');
    await lesson.settle(299);
    expect(lesson.count()).toBe('1');
    await lesson.settle(1);
    expect(lesson.searches()).toEqual(['emma', 'dracula'].map(line));
  });

  it('asks for a new prediction, with an empty box, when the switch changes mid-run', async () => {
    const lesson = await render();
    await lesson.predict(4);
    await lesson.run();
    await lesson.settle(150);

    await lesson.toggle();
    await lesson.settle(2000);

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect([lesson.box().value, lesson.count(), lesson.waiting()]).toEqual(['', '0', '']);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();
    await lesson.settle(900);

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about the operators.
describe('Map, filter, wait: the claims', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('drops the pending word when the wait comes before the filter', async () => {
    const typed = new Subject<string>();
    const long = (text: string) => text.length >= 2;
    const waitFirst: string[] = [];
    const filterFirst: string[] = [];
    typed.pipe(debounceTime(300), filter(long)).subscribe((word) => waitFirst.push(word));
    typed.pipe(filter(long), debounceTime(300)).subscribe((word) => filterFirst.push(word));

    typed.next('em');
    typed.next('e');
    await vi.advanceTimersByTimeAsync(300);

    expect([waitFirst, filterFirst]).toEqual([[], ['em']]);
  });

  it('compares each value with the one that last passed, and leaves the source as it was', () => {
    const typed = new Subject<string>();
    const changed = typed.pipe(
      map((text) => text.trim()),
      distinctUntilChanged(),
    );
    const raw: string[] = [];
    const seen: string[] = [];
    typed.subscribe((text) => raw.push(text));
    changed.subscribe((text) => seen.push(text));

    for (const text of ['tea', 'tea ', 'ten', 'tea']) typed.next(text);

    expect(seen).toEqual(['tea', 'ten', 'tea']);
    expect(raw).toEqual(['tea', 'tea ', 'ten', 'tea']);
  });

  it('can wait in the form itself, with debounce() of Signal Forms', async () => {
    const model = signal({ search: '' });
    const fields = TestBed.runInInjectionContext(() =>
      form(model, (path) => debounce(path.search, 300)),
    );

    fields.search().controlValue.set('emma');
    expect(model().search).toBe('');
    await vi.advanceTimersByTimeAsync(300);

    expect(model().search).toBe('emma');
  });

  it('does not wait with debounce() once the field is left', () => {
    const model = signal({ search: '' });
    const fields = TestBed.runInInjectionContext(() =>
      form(model, (path) => debounce(path.search, 300)),
    );

    fields.search().controlValue.set('emma');
    expect(model().search).toBe('');
    fields.search().markAsTouched();

    expect(model().search).toBe('emma');
  });
});
