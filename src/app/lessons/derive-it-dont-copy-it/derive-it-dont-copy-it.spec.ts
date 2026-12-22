import { computed, effect, linkedSignal, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { DeriveItDontCopyIt } from './derive-it-dont-copy-it';

const slug = 'derive-it-dont-copy-it';

async function render() {
  const fixture = TestBed.createComponent(DeriveItDontCopyIt);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    derive: () => click('[setup] input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    add: () => click('.demo .add'),
    header: () => host.querySelector('.demo output')?.textContent?.trim(),
    items: () => host.querySelectorAll('.demo li').length,
    inert: () => host.querySelector('.demo')?.hasAttribute('inert'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe("Derive it, don't copy it", () => {
  afterEach(() => localStorage.clear());

  it('shows a basket of 3 and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect([lesson.header(), lesson.items()]).toEqual(['3', 3]);
    expect(lesson.inert()).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('leaves the header at 3 when the count is a copy that remove() forgot', async () => {
    const lesson = await render();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 2. It is 3.');
    expect([lesson.header(), lesson.items()]).toEqual(['3', 2]);
    expect(lesson.inert()).toBe(false);
    // add() does update the copy, so the header stays one too high.
    await lesson.add();
    expect([lesson.header(), lesson.items()]).toEqual(['4', 3]);
  });

  it('follows the list when the count is computed', async () => {
    const lesson = await render();
    await lesson.derive();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect([lesson.header(), lesson.items()]).toEqual(['2', 2]);
    await lesson.add();
    expect([lesson.header(), lesson.items()]).toEqual(['3', 3]);
  });

  it('asks for a new prediction, with a fresh basket, when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.derive();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    expect([lesson.header(), lesson.items()]).toEqual(['3', 3]);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(3);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about computed(), effect() and linkedSignal().
describe("Derive it, don't copy it: the claims", () => {
  it('computes when read, keeps the result, and cannot be written', () => {
    const items = signal(['Tea']);
    let runs = 0;
    const count = computed(() => {
      runs++;
      return items().length;
    });
    expect(runs).toBe(0);

    expect([count(), count()]).toEqual([1, 1]);
    expect(runs).toBe(1);
    items.set(['Tea', 'Bread']);
    expect(count()).toBe(2);
    expect(runs).toBe(2);
    expect('set' in count).toBe(false);
  });

  it('leaves a copy made by an effect behind until the effect runs', () => {
    const items = signal(['Tea']);
    const copy = signal(0);
    TestBed.runInInjectionContext(() => effect(() => copy.set(items().length)));
    TestBed.tick();

    items.set(['Tea', 'Bread']);
    expect(copy()).toBe(1);

    TestBed.tick();
    expect(copy()).toBe(2);
  });

  it('gives a writable value that resets when its source changes with linkedSignal()', () => {
    const product = signal('Tea');
    const quantity = linkedSignal({ source: product, computation: () => 1 });

    quantity.set(4);
    expect(quantity()).toBe(4);
    product.set('Bread');
    expect(quantity()).toBe(1);
  });
});
