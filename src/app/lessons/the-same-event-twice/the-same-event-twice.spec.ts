import { TestBed } from '@angular/core/testing';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { Payments } from './demo';
import { provideRouter } from '@angular/router';
import { Progress } from '../../progress';
import { TheSameEventTwice } from './the-same-event-twice';

const slug = 'the-same-event-twice';

async function render() {
  vi.useFakeTimers();
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(TheSameEventTwice);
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

describe('The same event twice', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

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

  it('counts the repeat when the page cannot tell it from a new event', async () => {
    const lesson = await render();
    await lesson.predict(4);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.all('.demo li')).toEqual([
      'Order 1 was paid',
      'Order 2 was paid',
      'Order 2 was paid',
      'Order 3 was paid',
    ]);
    expect(lesson.demo()).toContain('Paid orders counted: 4');
    expect(lesson.verdict()).toContain('Right: 4.');
  });

  it('ignores the repeat when the page keeps the last seen id', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.all('.demo li')).toEqual([
      'Order 1 was paid',
      'Order 2 was paid',
      'Order 2 was paid, already counted',
      'Order 3 was paid',
    ]);
    expect(lesson.demo()).toContain('Paid orders counted: 3');
    expect(lesson.verdict()).toContain('Right: 3.');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(4);
    await lesson.run();
    await lesson.settle(4000);
    expect(lesson.verdict()).toContain('Right: 4.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('drops a run in progress when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(4);
    await lesson.run();
    await lesson.settle(700);
    expect(lesson.demo()).toContain('Order 1 was paid');

    await lesson.toggle();
    await lesson.settle(4000);

    // The run was dropped: no verdict, and the new desk heard nothing.
    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.demo()).not.toContain('Order 1 was paid');
    expect(lesson.demo()).toContain('Paid orders counted: 0');
  });

  it('gives the same answer on a second run', async () => {
    const lesson = await render();
    await lesson.predict(4);
    await lesson.run();
    await lesson.settle(4000);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.demo()).toContain('Paid orders counted: 4');
    expect(lesson.verdict()).toContain('Right: 4.');
  });

  it('asks a question that starts with "How many"', async () => {
    const lesson = await render();

    expect(lesson.clean(lesson.host.querySelector('legend'))).toMatch(/^How many /);
  });

  it('gives every link an address', async () => {
    const lesson = await render();

    const found = [...lesson.host.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(found).toEqual([
      '/learn/server-sent-events/come-back-without-losing-events',
      '/learn/live-data/let-the-server-speak-first',
    ]);
  });

  it('words the verdict and the note with what the desk did', async () => {
    const lesson = await render();
    const note = () => lesson.clean(lesson.host.querySelector('.stage .note'));
    expect(note()).toContain('repeats included');
    await lesson.predict(4);
    await lesson.run();
    await lesson.settle(4000);
    expect(lesson.verdict()).toContain('the page counted it again: 4 for three paid orders.');
    expect(lesson.verdict()).toContain('The event carried the same id as before');

    await lesson.toggle();
    expect(note()).toBe('A repeat is listed, but not counted.');
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.verdict()).toContain('It heard 4 paid events and counted 3.');
  });

  it('ignores a repeat that is not the last event, in the demo desk', async () => {
    vi.useFakeTimers();
    const server = new DemoEventServer();
    const fixture = TestBed.createComponent(Payments);
    fixture.componentRef.setInput('dedupe', true);
    fixture.componentInstance.start(() => server.connect('/orders/stream'));
    await vi.advanceTimersByTimeAsync(0);

    for (const id of [2, 5, 2, 5]) {
      server.send(`id: ${id}\nevent: order-paid\ndata: {"order":1}\n\n`);
    }

    expect(fixture.componentInstance.counted()).toBe(2);
    server.close();
  });
});
