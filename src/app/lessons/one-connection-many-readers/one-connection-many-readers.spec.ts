import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Progress } from '../../progress';
import { OneConnectionManyReaders } from './one-connection-many-readers';

const slug = 'one-connection-many-readers';

async function render() {
  vi.useFakeTimers();
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(OneConnectionManyReaders);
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
    note: () => clean(host.querySelector('.stage .note')) ?? '',
    done: (text: string) => vi.waitFor(() => expect(verdict()).toContain(text), { timeout: 4000 }),
  };
}

describe('One connection, many readers', () => {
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

  it('opens one connection per reader', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.demo()).toContain('Last event Order 2 was paid');
    expect(lesson.demo()).toContain('Orders placed 2 so far');
    expect(lesson.note()).toContain('Requests to the stream: 3');
    expect(lesson.note()).toContain('Open now: 3');
    expect(lesson.verdict()).toContain('Right: 3.');
  });

  it('opens one connection in the feed, shared by three readers', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.demo()).toContain('Last event Order 2 was paid');
    expect(lesson.demo()).toContain('Orders paid 2 so far');
    expect(lesson.note()).toContain('Requests to the stream: 1');
    expect(lesson.note()).toContain('Open now: 1');
    expect(lesson.verdict()).toContain('Right: 1.');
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
    await lesson.settle(600);
    expect(lesson.demo()).toContain('Order 1 was placed');

    await lesson.toggle();
    await lesson.settle(4000);

    // The run was dropped: no verdict, the server is gone, and the new readers heard nothing.
    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.note()).not.toContain('Requests to the stream: 3');
    expect(lesson.demo()).not.toContain('Order 1 was placed');
    expect(lesson.demo()).toContain('no events yet');
  });

  it('gives the same answer on a second run', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(4000);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.note()).toContain('Requests to the stream: 3');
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
      '/learn/server-sent-events/close-what-you-open',
      '/learn/async-data/streams-into-signals',
      '/learn/live-data/let-the-server-speak-first',
    ]);
  });

  it('words the verdict with the connections the server counted', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(4000);
    expect(lesson.verdict()).toContain('3 connections, one per reader.');
    expect(lesson.verdict()).toContain('the server sent every event 3 times');

    await lesson.toggle();
    await lesson.predict(1);
    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.verdict()).toContain('The feed service opened 1 connection');
  });

  it('shows whole classes: a template, the listener and the close', async () => {
    const lesson = await render();

    const [own, feed] = [...lesson.host.querySelectorAll('.code code')].map((c) => c.textContent);
    expect(own).toContain('template:');
    for (const code of [own, feed]) {
      expect(code).toContain('const hear =');
      expect(code).toContain('this.source?.close()');
      expect(code).toContain("new EventSource('http://localhost:4300/orders/stream')");
    }
  });

  it('shows the Observable that share() is applied to', async () => {
    const lesson = await render();

    const code = lesson.host.querySelector('app-in-depth app-code-sample code')?.textContent;
    expect(code).toContain('new Observable<MessageEvent<string>>');
    expect(code).toContain('return () => source.close();');
    expect(code).toContain('pipe(share())');
  });
});
