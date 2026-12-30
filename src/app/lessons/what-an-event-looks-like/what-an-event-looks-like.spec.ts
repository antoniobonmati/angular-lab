import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { Progress } from '../../progress';
import { WhatAnEventLooksLike } from './what-an-event-looks-like';

const slug = 'what-an-event-looks-like';

async function render() {
  vi.useFakeTimers();
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(WhatAnEventLooksLike);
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
    clean,
    all,
    click,
    verdict,
    run: () => click('.run'),
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    heard: () => all('.demo li'),
    done: (text: string) => vi.waitFor(() => expect(verdict()).toContain(text), { timeout: 4000 }),
  };
}

describe('What an event looks like', () => {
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
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();
    await lesson.settle(4000);

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('counts one event: a comment, an event without data and an unfinished one are not events', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.heard()).toEqual(['{"order":1}']);
    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.verdict()).toContain('Turn the switch on.');
  });

  it('counts two events when the missing blank line is added', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(2);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.heard()).toEqual(['{"order":1}', '{"order":2}']);
    expect(lesson.verdict()).toContain('Right: 2.');
  });

  it('tells a wrong guess what really happened', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.verdict()).toContain('You said 3. It was 1.');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    await lesson.settle(4000);
    expect(lesson.verdict()).toContain('Right: 1.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('gives the same answer on a second run', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();
    await lesson.settle(4000);
    expect(lesson.verdict()).toContain('You said 2. It was 1.');

    await lesson.predict(1);
    await lesson.run();
    await lesson.settle(4000);

    expect(lesson.verdict()).toContain('Right: 1.');
  });

  it('drops a run in progress when the switch changes, and closes what it opened', async () => {
    const lesson = await render();
    const close = vi.spyOn(DemoEventServer.prototype, 'close');
    await lesson.predict(1);
    await lesson.click('.run');
    await lesson.settle(1400);
    expect(lesson.heard().length).toBeGreaterThan(0);

    await lesson.toggle();
    await lesson.settle(5000);

    expect(close).toHaveBeenCalled();
    expect(lesson.verdict()).toBe('');
  });

  it('closes what it opened when the lesson goes away', async () => {
    const lesson = await render();
    const close = vi.spyOn(DemoEventServer.prototype, 'close');
    await lesson.predict(1);
    await lesson.click('.run');
    await lesson.settle(700);

    lesson.fixture.destroy();

    expect(close).toHaveBeenCalled();
  });

  it('links to the lesson that shows the practice server', async () => {
    const lesson = await render();

    expect(
      lesson.all('app-build-it a').some((a) => a?.includes('Let the server speak first')),
    ).toBe(true);
  });

  it('shows exactly the text the demo sends, with the switch off and on', async () => {
    const lesson = await render();
    const send = vi.spyOn(DemoEventServer.prototype, 'send');
    const shown = () =>
      [...lesson.host.querySelectorAll('[setup] code, .code app-code-sample code')]
        .map((code) => code.textContent ?? '')
        .filter((code) => code.startsWith(':'));

    for (const [complete, guess] of [
      [false, 1],
      [true, 2],
    ] as const) {
      if (complete) await lesson.toggle();
      send.mockClear();
      await lesson.predict(guess);
      await lesson.run();
      await lesson.settle(4000);

      const sent = send.mock.calls.map(([text]) => text).join('');
      expect(shown()).toEqual([sent, sent]);
      expect(sent.endsWith('\n\n')).toBe(complete);
    }
  });

  it('keeps both spaces of the two-space example visible', async () => {
    const lesson = await render();

    const codes = [...lesson.host.querySelectorAll('app-in-depth code')].map(
      (code) => code.textContent,
    );
    expect(codes).toContain('data:\u00a0\u00a01');
  });
});
