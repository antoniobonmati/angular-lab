import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { Progress } from '../../progress';
import { LetTheServerSpeakFirst } from './let-the-server-speak-first';

const slug = 'let-the-server-speak-first';

async function render() {
  vi.useFakeTimers();
  const fixture = TestBed.createComponent(LetTheServerSpeakFirst);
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
    heard: () => all('.demo ol li'),
    done: (text: string) => vi.waitFor(() => expect(verdict()).toContain(text), { timeout: 4000 }),
  };
}

/** The demo's event server and its page's connection, once the run opens them. */
const eventSide = () => {
  const side: { server?: DemoEventServer; source?: EventSource } = {};
  const connect = DemoEventServer.prototype.connect;
  vi.spyOn(DemoEventServer.prototype, 'connect').mockImplementation(function (
    this: DemoEventServer,
    url?: string,
  ) {
    side.server = this;
    side.source = connect.call(this, url);
    return side.source;
  });
  return side;
};

describe('Let the server speak first', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(5);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(5);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();
    await lesson.settle(4000);

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('takes 5 of 6 asks to bring the five updates by polling', async () => {
    const lesson = await render();
    await lesson.predict(5);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.heard()).toEqual([
      '0.4 s asked: nothing new',
      '1.0 s asked: order-placed, order 1',
      '1.6 s asked: order-paid, order 1',
      '2.2 s asked: order-shipped, order 1',
      '2.8 s asked: order-placed, order 2',
      '3.4 s asked: order-paid, order 2',
    ]);
    expect(lesson.verdict()).toContain('Right: 5.');
    expect(lesson.verdict()).toContain(
      'The page made 6 requests. 5 of them brought an update and 1 found nothing new.',
    );
    expect(lesson.verdict()).toContain(
      'The first update happened at 0.5 s and reached the page at 1.0 s: a change waits for the next ask.',
    );
    expect(lesson.verdict()).toContain('Turn the switch on to let the server speak first.');
  });

  it('asks a server through HttpClient, once every 0.6 seconds', async () => {
    const get = vi.spyOn(HttpClient.prototype, 'get');
    const lesson = await render();
    await lesson.predict(5);

    await lesson.run();
    await lesson.settle(4000);

    expect(get.mock.calls.map(([url]) => url)).toEqual([
      '/api/orders?after=0',
      '/api/orders?after=0',
      '/api/orders?after=1',
      '/api/orders?after=2',
      '/api/orders?after=3',
      '/api/orders?after=4',
    ]);
  });

  it('counts the requests the event server really got', async () => {
    const side = eventSide();
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);
    await lesson.run();
    await lesson.settle(1200);

    side.server!.drop(); // the page connects again after a second
    await lesson.settle(2900);

    expect(lesson.verdict()).toContain('You said 1. It was 2.');
    expect(lesson.verdict()).toContain('2 requests');
  });

  it('takes 1 request to bring the five updates over an event stream', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.heard()).toEqual([
      'order-placed: order 1',
      'order-paid: order 1',
      'order-shipped: order 1',
      'order-placed: order 2',
      'order-paid: order 2',
    ]);
    expect(lesson.all('.demo .requests')).toEqual(['1 request, 5 updates']);
    expect(lesson.verdict()).toContain('Right: 1.');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(5);
    await lesson.run();
    await lesson.settle(4000);
    expect(lesson.verdict()).toContain('Right: 5.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('gives the same answer on a second run', async () => {
    const lesson = await render();
    await lesson.predict(5);
    await lesson.run();
    await lesson.settle(4000);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.heard().length).toBe(6);
    expect(lesson.verdict()).toContain('Right: 5.');
  });

  it('drops a run in progress when the switch changes, and closes its server', async () => {
    const lesson = await render();
    await lesson.predict(5);
    await lesson.run();
    await lesson.settle(700); // the first ask and the first update are in
    expect(lesson.heard().length).toBeGreaterThan(0);

    await lesson.toggle();
    await lesson.settle(3500);

    // A new round drew an empty stage: the dropped run did nothing more.
    expect(lesson.heard()).toEqual([]);
  });

  it('stops asking at once when the lesson is destroyed', async () => {
    const get = vi.spyOn(HttpClient.prototype, 'get');
    const lesson = await render();
    await lesson.predict(5);
    await lesson.run();
    await lesson.settle(1100);
    const asked = get.mock.calls.length;

    lesson.fixture.destroy();
    await lesson.settle(3500);

    expect(get.mock.calls.length).toBe(asked);
    expect(vi.getTimerCount()).toBe(0);
  });

  for (const [when, leave] of [
    ['the switch changes', (lesson: Awaited<ReturnType<typeof render>>) => lesson.toggle()],
    [
      'the lesson is destroyed',
      async (lesson: Awaited<ReturnType<typeof render>>) => lesson.fixture.destroy(),
    ],
  ] as const) {
    it(`closes the event connection at once when ${when}`, async () => {
      const side = eventSide();
      const lesson = await render();
      await lesson.toggle();
      await lesson.predict(1);
      await lesson.run();
      await lesson.settle(700);
      expect(side.server!.open()).toBe(1);

      await leave(lesson);
      await lesson.settle(1);

      expect([side.server!.open(), side.source!.readyState]).toEqual([0, 2]);
      await lesson.settle(3500);
      expect([side.server!.requests(), vi.getTimerCount()]).toEqual([1, 0]);
    });
  }
});
