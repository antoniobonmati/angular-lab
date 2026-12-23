import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { AnimateWhatEntersAndLeaves } from './animate-what-enters-and-leaves';

const slug = 'animate-what-enters-and-leaves';

// jsdom has no getAnimations(), so Angular finds nothing to wait for and removes rows at once,
// as it does when a device asks for less motion. The browser tests watch the real animation.
async function render() {
  const fixture = TestBed.createComponent(AnimateWhatEntersAndLeaves);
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
  return {
    host,
    click,
    settle,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: async () => {
      await click('.run');
      await settle(600);
    },
    rows: () => [...host.querySelectorAll('.demo li span')].map((book) => book.textContent?.trim()),
    count: () => host.querySelector('.demo output')?.textContent?.trim(),
    inert: () => host.querySelector('.demo')?.hasAttribute('inert'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('Animate what enters and leaves', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('lists three books and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.rows()).toEqual(['Frankenstein', 'Dracula', 'Emma']);
    expect([lesson.inert(), lesson.runDisabled(), lesson.verdict()]).toEqual([true, true, '']);
  });

  it('counts 2 rows right after a removal without animate.leave', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It is 2.');
    expect(lesson.verdict()).toContain('in the same update');
    expect(lesson.rows()).toEqual(['Dracula', 'Emma']);
    expect([lesson.count(), lesson.inert()]).toEqual(['2', false]);
  });

  it('says that nothing was animating when the row cannot wait', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.verdict()).toContain('nothing on it was animating');
  });

  it('adds a removed book back, and starts again on the next run', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();

    await lesson.click('.demo .add');
    expect(lesson.rows()).toEqual(['Dracula', 'Emma', 'Frankenstein']);

    await lesson.run();
    expect(lesson.rows()).toEqual(['Dracula', 'Emma']);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked(), lesson.runDisabled()]).toEqual(['', 0, true]);
    expect(lesson.rows()).toHaveLength(3);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(2);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
