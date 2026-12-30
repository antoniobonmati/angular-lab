import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { Progress } from '../../progress';
import { DemoSocket, DemoWebSocketServer } from '../a-conversation-both-ways/demo-websocket';
import { PollingSseOrWebsocket } from './polling-sse-or-websocket';

const slug = 'polling-sse-or-websocket';

async function render() {
  vi.useFakeTimers();
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(PollingSseOrWebsocket);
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
    ways: () => all('.demo h3'),
    totals: () => all('.demo .total'),
    done: (text: string) => vi.waitFor(() => expect(verdict()).toContain(text), { timeout: 4000 }),
  };
}

describe('Polling, SSE or WebSocket', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(6);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(6);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();
    await lesson.settle(4200);

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('measures all three ways over the same four seconds', async () => {
    const lesson = await render();
    await lesson.predict(6);

    await lesson.run();
    await lesson.settle(4200);

    expect(lesson.ways()).toEqual([
      'Asking, every 0.6 s',
      'Listening, with EventSource',
      'WebSocket',
    ]);
    expect(lesson.totals()).toEqual([
      '6 requests, 3 brought a change',
      '1 request, 3 changes on it',
      '1 connection, 4 messages: 1 sent, 3 got',
    ]);
    expect(lesson.verdict()).toContain('Right: 6.');
    expect(lesson.verdict()).toContain(
      'The asking page made 6 requests, at 0.6, 1.2, 1.8, 2.4, 3.0, 3.6 s. ' +
        '3 answers brought a change and 3 carried the letter already on screen.',
    );
    expect(lesson.verdict()).toContain('Turn the switch on to ask about the listening page.');
    expect(lesson.all('.demo section:nth-child(2) li')).toEqual([
      '0.8 s got B',
      '1.6 s got C',
      '2.6 s got D',
    ]);
  });

  it('the listening way takes 1 request', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();
    await lesson.settle(4200);

    expect(lesson.totals().slice(0, 2)).toEqual([
      '6 requests, 3 brought a change',
      '1 request, 3 changes on it',
    ]);
    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.verdict()).toContain('3 changes arrived on it as they happened.');
    expect(lesson.verdict()).toContain('The asking page made 6 requests in the same time');
    expect(lesson.verdict()).toContain(
      'used 1 connection, and could also send on it: 1 sent, 3 got.',
    );
  });

  it('asks about the page the switch names', async () => {
    const lesson = await render();
    const question = () => lesson.host.querySelector('legend')?.textContent?.trim();
    expect(question()).toBe('How many requests does the asking page make?');

    await lesson.toggle();

    expect(question()).toBe('How many requests does the listening page make?');
  });

  it('really sends on the socket, and really asks through HttpClient', async () => {
    const send = vi.spyOn(DemoSocket.prototype, 'send');
    const get = vi.spyOn(HttpClient.prototype, 'get');
    const lesson = await render();
    await lesson.predict(6);

    await lesson.run();
    await lesson.settle(4200);

    expect(send.mock.calls).toEqual([['watch']]);
    expect(get.mock.calls.length).toBe(6);
  });

  it('counts right while it is still running', async () => {
    const lesson = await render();
    await lesson.predict(6);

    await lesson.run();
    await lesson.settle(900);

    expect(lesson.totals()).toEqual([
      '1 request, 0 brought a change',
      '1 request, 1 change on it',
      '1 connection, 2 messages: 1 sent, 1 got',
    ]);
  });

  it('counts the requests the event server really got', async () => {
    const connect = vi.spyOn(DemoEventServer.prototype, 'connect');
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);
    await lesson.run();
    await lesson.settle(1200);

    (connect.mock.contexts[0] as DemoEventServer).drop();
    await lesson.settle(3000);

    expect(lesson.verdict()).toContain('You said 1. It was 2.');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(6);
    await lesson.run();
    await lesson.settle(4200);
    expect(lesson.verdict()).toContain('Right: 6.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('gives the same answer on a second run', async () => {
    const lesson = await render();
    await lesson.predict(6);
    await lesson.run();
    await lesson.settle(4200);

    await lesson.run();
    await lesson.settle(4200);

    expect(lesson.totals()).toEqual([
      '6 requests, 3 brought a change',
      '1 request, 3 changes on it',
      '1 connection, 4 messages: 1 sent, 3 got',
    ]);
    expect(lesson.verdict()).toContain('Right: 6.');
  });

  it('drops a run in progress when the switch changes, and closes its servers', async () => {
    const lesson = await render();
    await lesson.predict(6);
    await lesson.run();
    await lesson.settle(1000);
    expect(lesson.ways().length).toBe(3);

    await lesson.toggle();
    await lesson.settle(3500);

    // A new round drew an empty stage: the dropped run measured nothing more.
    expect(lesson.ways()).toEqual([]);
  });

  for (const [when, leave] of [
    ['the switch changes', (lesson: Awaited<ReturnType<typeof render>>) => lesson.toggle()],
    [
      'the lesson is destroyed',
      async (lesson: Awaited<ReturnType<typeof render>>) => lesson.fixture.destroy(),
    ],
  ] as const) {
    it(`closes its connections at once when ${when}`, async () => {
      const sources = vi.spyOn(DemoEventServer.prototype, 'connect');
      const sockets = vi.spyOn(DemoWebSocketServer.prototype, 'connect');
      const get = vi.spyOn(HttpClient.prototype, 'get');
      const lesson = await render();
      await lesson.predict(6);
      await lesson.run();
      await lesson.settle(1000);
      const source = sources.mock.results[0].value as EventSource;
      const socket = sockets.mock.results[0].value as DemoSocket;
      expect([source.readyState, socket.readyState]).toEqual([1, DemoSocket.OPEN]);

      await leave(lesson);
      await lesson.settle(1);

      expect([source.readyState, socket.readyState]).toEqual([2, DemoSocket.CLOSED]);
      await lesson.settle(3500);
      expect([get.mock.calls.length, vi.getTimerCount()]).toEqual([1, 0]);
    });
  }
});
