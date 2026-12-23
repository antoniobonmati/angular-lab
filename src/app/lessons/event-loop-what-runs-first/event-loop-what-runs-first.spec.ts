import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { EventLoopWhatRunsFirst } from './event-loop-what-runs-first';

const slug = 'event-loop-what-runs-first';

async function render() {
  vi.useFakeTimers();
  const fixture = TestBed.createComponent(EventLoopWhatRunsFirst);
  fixture.componentRef.setInput('slug', slug);
  const settle = async (ms = 0) => {
    await vi.advanceTimersByTimeAsync(ms);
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

describe('The event loop: what runs first?', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  const reduceMotion = () =>
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true })),
    );
  afterEach(() => vi.unstubAllGlobals());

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

  it('shows the recorded order: the microtask of timer A runs before timer B', async () => {
    const lesson = await render();
    await lesson.predict(5);

    await lesson.run();
    await lesson.settle(5000);

    expect(lesson.all('.demo li .text')).toEqual([
      'script',
      'promise',
      'timer A',
      'after A',
      'timer B',
    ]);
    expect(lesson.all('.demo li small')).toEqual([
      'the script, a task',
      'microtask',
      'task',
      'microtask',
      'task',
    ]);
    expect(lesson.verdict()).toContain('You said 5. It was 4.');
  });

  it('replays the log one line at a time, and answers only when all of it is shown', async () => {
    const lesson = await render();
    await lesson.predict(4);

    await lesson.run();
    await lesson.settle(100);

    expect(lesson.all('.demo li .text')).toEqual(['script']);
    expect(lesson.verdict()).toBe('');
    await lesson.settle(5000);
    expect(lesson.verdict()).toContain('Right: 4.');
  });

  it('shows the whole log at once with reduced motion', async () => {
    reduceMotion();
    const lesson = await render();
    await lesson.predict(4);

    await lesson.run();
    await lesson.settle(10);

    expect(lesson.all('.demo li')).toHaveLength(5);
    expect(lesson.verdict()).toContain('Right: 4.');
  });

  it('with setTimeout inside timer A, “after A” waits behind timer B', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(4);

    await lesson.run();
    await lesson.settle(5000);

    expect(lesson.all('.demo li .text')).toEqual([
      'script',
      'promise',
      'timer A',
      'timer B',
      'after A',
    ]);
    expect(lesson.verdict()).toContain('You said 4. It was 5.');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(4);
    await lesson.run();
    await lesson.settle(5000);
    expect(lesson.verdict()).toContain('Right: 4.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });
});
