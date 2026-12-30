import { TestBed } from '@angular/core/testing';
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
    expect(lesson.verdict()).toContain('Turn the switch on to let the server speak first.');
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

  it('drops a run in progress when the lesson is destroyed', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);
    await lesson.run();
    await lesson.settle(700);

    lesson.fixture.destroy();
    await lesson.settle(3500);

    // Nothing reconnects and nothing is left behind.
    expect(vi.getTimerCount()).toBe(0);
  });
});
