import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhatReRenders } from './what-re-renders';

const slug = 'what-re-renders';

async function render() {
  const fixture = TestBed.createComponent(WhatReRenders);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const run = () => click('.run');
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  return {
    host,
    click,
    run,
    verdict,
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    rows: () => [...host.querySelectorAll('[data-template]')].map((row) => clean(row)),
    jars: () => clean(host.querySelector('.demo output')),
  };
}

describe('What makes a component re-render?', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('runs the clicked component and every one above it, even with an empty handler', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.rows()).toEqual(['Shop ran', 'Aisle ran', 'Shelf ran', 'Till did not run']);
    expect(lesson.jars()).toBe('12');
  });

  it('runs only the component that reads the signal when code sets it', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It was 1.');
    expect(lesson.rows()).toEqual([
      'Shop did not run',
      'Aisle did not run',
      'Shelf ran',
      'Till did not run',
    ]);
    expect(lesson.jars()).toBe('13');
  });

  it('measures again on a second run', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
  });
  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(3);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
