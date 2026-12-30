import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Progress } from '../../progress';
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
      'Turn the switch on to ask about the listening page instead.',
    );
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

  it('drops a run in progress when the lesson is destroyed', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);
    await lesson.run();
    await lesson.settle(1000);

    lesson.fixture.destroy();
    await lesson.settle(3500);

    // Nothing reconnects and no timers are left.
    expect(vi.getTimerCount()).toBe(0);
  });
});
