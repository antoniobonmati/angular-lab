import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Progress } from '../../progress';
import { SayWhatHappened } from './say-what-happened';

const slug = 'say-what-happened';

async function render() {
  vi.useFakeTimers();
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(SayWhatHappened);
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

describe('Say what happened', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('tells no part directly when the sender publishes the event', async () => {
    const lesson = await render();
    await lesson.predict(0);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.demo()).toContain('Order 1 was paid');
    expect(lesson.demo()).toContain('Paid orders: 2');
    expect(lesson.verdict()).toContain('Right: 0.');
  });

  it('calls all three parts when the sender must name each one', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.demo()).toContain('Paid orders: 2');
    expect(lesson.verdict()).toContain('Right: 3.');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();
    await lesson.settle(4000);
    expect(lesson.verdict()).toContain('Right: 0.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('drops a run in progress when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();
    await lesson.settle(600); // the first event has gone out
    expect(lesson.demo()).toContain('Order 1 was placed');

    await lesson.toggle();
    await lesson.settle(4000);

    // The run was dropped: no verdict, and the new checkout heard nothing.
    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.demo()).not.toContain('Order 1 was placed');
    expect(lesson.demo()).toContain('Paid orders: 0');
  });

  it('gives the same answer on a second run', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();
    await lesson.settle(4000);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.demo()).toContain('Paid orders: 2');
    expect(lesson.verdict()).toContain('Right: 0.');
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
      '/learn/live-data/let-the-server-speak-first',
    ]);
  });

  it('words the verdict with the number the demo counted', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();
    await lesson.settle(4000);
    expect(lesson.verdict()).toContain(
      'For each payment the sender published an event, and called 0 of the parts by name.',
    );

    await lesson.toggle();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.verdict()).toContain('The sender called 3 parts by name');
  });
});
