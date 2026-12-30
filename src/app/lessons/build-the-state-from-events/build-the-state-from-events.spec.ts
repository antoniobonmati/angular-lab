import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Progress } from '../../progress';
import { BuildTheStateFromEvents } from './build-the-state-from-events';

const slug = 'build-the-state-from-events';

async function render() {
  vi.useFakeTimers();
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(BuildTheStateFromEvents);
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
    demo: () => clean(host.querySelector('.demo')) ?? '',
    done: (text: string) => vi.waitFor(() => expect(verdict()).toContain(text), { timeout: 4000 }),
  };
}

describe('Build the state from events', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(3);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('counts what the events say, in the order they arrive', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.all('.demo dd')).toEqual(['3', '3', '3']);
    expect(lesson.verdict()).toContain('Right: 3.');
  });

  it('keeps the state the events left it at, when one is left out', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(2);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.all('.demo dd')).toEqual(['3', '3', '2']);
    expect(lesson.verdict()).toContain('Right: 2.');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(4000);
    expect(lesson.verdict()).toContain('Right: 3.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('drops a run in progress when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(1000); // some events have gone out
    expect(lesson.demo()).toContain('Order 1 was placed');

    await lesson.toggle();
    await lesson.settle(4000);

    // The run was dropped: no verdict, and the new board heard nothing.
    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.demo()).not.toContain('Order 1 was placed');
    expect(lesson.all('.demo dd')).toEqual(['0', '0', '0']);
  });

  it('gives the same answer on a second run', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(4000);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.all('.demo dd')).toEqual(['3', '3', '3']);
    expect(lesson.verdict()).toContain('Right: 3.');
  });

  it('asks a question that starts with "How many"', async () => {
    const lesson = await render();

    expect(lesson.clean(lesson.host.querySelector('legend'))).toMatch(/^How many /);
  });

  it('gives every link an address', async () => {
    const lesson = await render();

    const found = [...lesson.host.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(found).toEqual([
      '/learn/async-data/streams-into-signals',
      '/learn/server-sent-events/come-back-without-losing-events',
      '/learn/live-data/let-the-server-speak-first',
    ]);
  });

  it('words the verdict with the numbers the board counted', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(4000);
    expect(lesson.verdict()).toContain(
      '9 events arrived, and the state counts them: 3 placed, 3 paid and 3 shipped.',
    );

    await lesson.toggle();
    await lesson.predict(2);
    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.verdict()).toContain(
      'The page never heard that order 2 shipped, so it counts one shipped less: 3 paid, 2 shipped.',
    );
  });
});
