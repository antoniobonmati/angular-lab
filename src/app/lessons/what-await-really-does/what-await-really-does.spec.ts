import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhatAwaitReallyDoes } from './what-await-really-does';

const slug = 'what-await-really-does';

async function render() {
  const fixture = TestBed.createComponent(WhatAwaitReallyDoes);
  fixture.componentRef.setInput('slug', slug);
  const settle = async () => {
    await fixture.whenStable();
  };
  await settle();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const all = (selector: string) =>
    [...host.querySelectorAll(selector)].map((found) => clean(found));
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await settle();
  };
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  return {
    host,
    settle,
    clean,
    all,
    click,
    verdict,
    run: () => click('.run'),
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    done: (text: string) => vi.waitFor(() => expect(verdict()).toContain(text), { timeout: 4000 }),
  };
}

describe('What does await really do?', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.all('.demo li')).toEqual([]);

    await lesson.predict(4);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(4);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('returns to the caller at await, and runs the rest before the later then()', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    await lesson.done('You said 3. It was 4.');

    expect(lesson.all('.demo li .text')).toEqual([
      'before',
      'save starts',
      'after',
      'after await',
      'then',
    ]);
  });

  it('awaiting a timer lets the then() run first', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(4);

    await lesson.run();
    await lesson.done('You said 4. It was 5.');

    expect(lesson.all('.demo li .text')).toEqual([
      'before',
      'save starts',
      'after',
      'then',
      'after await',
    ]);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(4);
    await lesson.run();
    await lesson.done('Right: 4.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });
});
