import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { AConversationBothWays } from './a-conversation-both-ways';
import { DemoSocket, DemoWebSocketServer } from './demo-websocket';

const slug = 'a-conversation-both-ways';

async function render() {
  vi.useFakeTimers();
  const fixture = TestBed.createComponent(AConversationBothWays);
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
    fixture,
    host,
    settle,
    all,
    click,
    verdict,
    run: () => click('.run'),
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    lines: () => all('.demo ol li'),
    done: (text: string) => vi.waitFor(() => expect(verdict()).toContain(text), { timeout: 4000 }),
  };
}

/** Every socket the demo opens, to prove that none is left open. */
const sockets = () => {
  const connect = vi.spyOn(DemoWebSocketServer.prototype, 'connect');
  return () => connect.mock.results.map((result) => (result.value as DemoSocket).readyState);
};

const hello = ['sent: watch', 'got: watching'];
const lines = (at: string, ...texts: string[]) => texts.map((text) => `${at} s ${text}`);

describe('A conversation both ways', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks how many times the page connects again, and waits for a prediction', async () => {
    const lesson = await render();

    expect(lesson.host.querySelector('legend')?.textContent?.trim()).toBe(
      'How many times does the page connect again?',
    );
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(0);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();
    await lesson.settle(4200);

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('drops the line twice and never connects again without a handler', async () => {
    const drops = vi.spyOn(DemoWebSocketServer.prototype, 'dropAll');
    const states = sockets();
    const lesson = await render();
    await lesson.predict(0);

    await lesson.run();
    await lesson.settle(4200);

    expect(drops).toHaveBeenCalledTimes(2);
    expect(lesson.lines()).toEqual([
      ...lines('0.0', 'connected', ...hello),
      ...lines('0.5', 'got: price 4'),
      ...lines('1.0', 'closed (code 1006)'),
    ]);
    expect(lesson.verdict()).toContain('Right: 0.');
    expect(lesson.verdict()).toContain('close event with code 1006');
    expect(lesson.verdict()).toContain('The server sent 3 prices and the page got 1.');
    expect(states()).toEqual([DemoSocket.CLOSED]);
  });

  it('connects again from onclose after each of the same two drops', async () => {
    const drops = vi.spyOn(DemoWebSocketServer.prototype, 'dropAll');
    const states = sockets();
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(2);

    await lesson.run();
    await lesson.settle(4200);

    expect(drops).toHaveBeenCalledTimes(2);
    expect(lesson.lines()).toEqual([
      ...lines('0.0', 'connected', ...hello),
      ...lines('0.5', 'got: price 4'),
      ...lines('1.0', 'closed (code 1006)'),
      ...lines('1.4', 'connected', ...hello),
      ...lines('1.8', 'got: price 5'),
      ...lines('2.2', 'closed (code 1006)'),
      ...lines('2.6', 'connected', ...hello),
      ...lines('3.4', 'got: price 6'),
    ]);
    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.verdict()).toContain('the page got 3 of the 3 prices');
    expect(states()).toEqual([DemoSocket.CLOSED, DemoSocket.CLOSED, DemoSocket.CLOSED]);
  });

  it('connects again only when a close really happens', async () => {
    vi.spyOn(DemoWebSocketServer.prototype, 'dropAll').mockImplementation(() => undefined);
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(0);

    await lesson.run();
    await lesson.settle(4200);

    expect(lesson.verdict()).toContain('Right: 0.');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();
    await lesson.settle(4200);
    expect(lesson.verdict()).toContain('Right: 0.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  for (const [when, leave] of [
    ['the switch changes', (lesson: Awaited<ReturnType<typeof render>>) => lesson.toggle()],
    [
      'the lesson is destroyed',
      async (lesson: Awaited<ReturnType<typeof render>>) => lesson.fixture.destroy(),
    ],
  ] as const) {
    it(`stops the reconnect and closes the sockets when ${when}`, async () => {
      const states = sockets();
      const lesson = await render();
      await lesson.toggle();
      await lesson.predict(2);
      await lesson.run();
      await lesson.settle(1200); // dropped, and waiting to connect again

      await leave(lesson);
      await lesson.settle(3500);

      expect(states()).toEqual([DemoSocket.CLOSED]);
      expect(vi.getTimerCount()).toBe(0);
    });

    it(`closes an open socket at once when ${when}`, async () => {
      const states = sockets();
      const lesson = await render();
      await lesson.predict(0);
      await lesson.run();
      await lesson.settle(100);
      expect(states()).toEqual([DemoSocket.OPEN]);

      await leave(lesson);
      await lesson.settle(1);

      expect(states()).toEqual([DemoSocket.CLOSED]);
    });
  }
});
