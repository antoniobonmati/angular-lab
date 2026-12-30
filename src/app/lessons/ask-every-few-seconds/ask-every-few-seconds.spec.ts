import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { AskEveryFewSeconds } from './ask-every-few-seconds';
import { SensorServer } from './demo';

const slug = 'ask-every-few-seconds';

async function render() {
  vi.useFakeTimers();
  const fixture = TestBed.createComponent(AskEveryFewSeconds);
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
  const asks = () => host.querySelectorAll('.demo ol li').length;
  return {
    fixture,
    host,
    settle,
    all,
    click,
    verdict,
    asks,
    run: () => click('.run'),
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    serverHolds: () => clean(host.querySelector('.demo .holds')) ?? '',
    done: (text: string) => vi.waitFor(() => expect(verdict()).toContain(text), { timeout: 4000 }),
  };
}

describe('Ask again every few seconds', () => {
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
    await lesson.settle(3700);

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('brings a change with 3 of 7 asks at 0.5 s, and misses none', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(3700);

    expect(lesson.asks()).toBe(7);
    expect(lesson.all('.demo ol li')).toEqual([
      '0.5 s asked: got A (no change)',
      '1.0 s asked: got B (change)',
      '1.5 s asked: got B (no change)',
      '2.0 s asked: got C (change)',
      '2.5 s asked: got D (change)',
      '3.0 s asked: got D (no change)',
      '3.5 s asked: got D (no change)',
    ]);
    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.verdict()).toContain(
      'The page asked 7 times, and 3 answers brought a change: B, C, D.',
    );
    expect(lesson.verdict()).toContain('B happened at 0.8 s and was shown at 1.0 s.');
    expect(lesson.verdict()).toContain('Now turn the switch on.');
  });

  it('brings a change with 2 of 3 asks at 1.3 s, and never shows B', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(2);

    await lesson.run();
    await lesson.settle(3700);

    expect(lesson.asks()).toBe(3);
    expect(lesson.all('.demo ol li')).toEqual([
      '0.5 s asked: got A (no change)',
      '1.8 s asked: got C (change)',
      '3.1 s asked: got D (change)',
    ]);
    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.verdict()).toContain('It never showed B.');
    expect(lesson.verdict()).toContain(
      'no ask fell in that time: the asks came at 0.5, 1.8, 3.1 s.',
    );
    expect(lesson.verdict()).toContain('C stayed just as long, but an ask fell inside its time.');
  });

  it('asks a server through HttpClient', async () => {
    const get = vi.spyOn(HttpClient.prototype, 'get');
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(3700);

    expect(get.mock.calls.map(([url]) => url)).toEqual(Array(7).fill('/api/letter'));
  });

  it("stops the server's changes at once when the lesson is destroyed", async () => {
    const stop = vi.spyOn(SensorServer.prototype, 'stop');
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(600);
    expect(stop).not.toHaveBeenCalled();

    lesson.fixture.destroy();

    expect(stop).toHaveBeenCalled();
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(3700);
    expect(lesson.verdict()).toContain('Right: 3.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('gives the same answer on a second run', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(3700);

    await lesson.run();
    await lesson.settle(3700);

    expect(lesson.asks()).toBe(7);
    expect(lesson.verdict()).toContain('Right: 3.');
  });

  it('drops a run in progress when the switch changes, and stops the server', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(600); // one ask so far, and the value is still A
    expect(lesson.asks()).toBe(1);
    expect(lesson.serverHolds()).toBe('The server holds A.');

    await lesson.toggle();
    await lesson.settle(3000); // by now the server would hold B, C and D

    // A new round drew an empty stage: the dropped run asked nothing more.
    expect(lesson.asks()).toBe(0);
  });

  it('drops a run in progress when the lesson is destroyed, and stops the server', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(600);
    expect(lesson.asks()).toBe(1);

    lesson.fixture.destroy();
    await lesson.settle(3000);

    // The run stopped, and the server's pending changes with it: no timers are left.
    expect(vi.getTimerCount()).toBe(0);
  });
});
