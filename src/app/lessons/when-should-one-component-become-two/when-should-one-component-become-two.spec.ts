import { Component, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhenShouldOneComponentBecomeTwo } from './when-should-one-component-become-two';

const slug = 'when-should-one-component-become-two';

async function render() {
  const fixture = TestBed.createComponent(WhenShouldOneComponentBecomeTwo);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string, index = 0) => {
    host.querySelectorAll<HTMLElement>(selector)[index]?.click();
    await fixture.whenStable();
  };
  return {
    split: () => click('[setup] input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    details: (order: number) => click('.demo button', order),
    open: () =>
      [...host.querySelectorAll('.demo li')].map((row) => !!row.querySelector('.details')),
    inert: () => host.querySelector('.demo')?.hasAttribute('inert'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('When should one component become two?', () => {
  afterEach(() => localStorage.clear());

  it('shows three closed orders and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.open()).toEqual([false, false, false]);
    expect(lesson.inert()).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('opens all three orders when one component holds one signal', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It is 3.');
    expect(lesson.open()).toEqual([true, true, true]);
    expect(lesson.inert()).toBe(false);
  });

  it('opens one order when each order has its own component', async () => {
    const lesson = await render();
    await lesson.split();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.open()).toEqual([true, false, false]);
    await lesson.details(2);
    expect(lesson.open()).toEqual([true, false, true]);
  });

  it('asks for a new prediction, with a fresh list, when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.split();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.open()).toEqual([false, false, false]);
  });

  it('starts from a fresh list on every run', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.run();

    expect(lesson.open()).toEqual([true, true, true]);
    expect(lesson.verdict()).toContain('Right: 3.');
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about track.
@Component({
  selector: 'app-test-row',
  template: `<button type="button" (click)="open.set(true)">
    {{ name() }}{{ open() ? ' open' : '' }}
  </button>`,
})
class Row {
  readonly name = input.required<string>();
  readonly open = signal(false);
}

@Component({
  imports: [Row],
  template: `
    <div class="by-id">
      @for (name of names(); track name) {
        <app-test-row [name]="name" />
      }
    </div>
    <div class="by-position">
      @for (name of names(); track $index) {
        <app-test-row [name]="name" />
      }
    </div>
  `,
})
class TwoLists {
  readonly names = signal(['Ana', 'Ben']);
}

describe('When should one component become two: row state and track', () => {
  it('follows the item with a key, stays in place with $index, and is lost on removal', async () => {
    const fixture = TestBed.createComponent(TwoLists);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const rows = (list: string) =>
      [...host.querySelectorAll(`.${list} button`)].map((row) => row.textContent?.trim());
    const set = async (names: string[]) => {
      fixture.componentInstance.names.set(names);
      await fixture.whenStable();
    };
    host.querySelector<HTMLButtonElement>('.by-id button')?.click();
    host.querySelector<HTMLButtonElement>('.by-position button')?.click();
    await fixture.whenStable();

    await set(['Ben', 'Ana']);

    expect(rows('by-id')).toEqual(['Ben', 'Ana open']);
    expect(rows('by-position')).toEqual(['Ben open', 'Ana']);

    await set(['Ben']);
    await set(['Ben', 'Ana']);
    expect(rows('by-id')).toEqual(['Ben', 'Ana']);
  });
});
