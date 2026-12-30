import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { AConversationBothWays } from './a-conversation-both-ways';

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

describe('A conversation both ways', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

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

  it('the browser connects once, and never again by itself', async () => {
    const lesson = await render();
    await lesson.predict(0);

    await lesson.run();
    await lesson.settle(4200);

    expect(lesson.lines()).toEqual([
      '0.0 s connected',
      '0.0 s sent: watch',
      '0.0 s got: watching',
      '0.6 s got: price 4',
      '1.2 s got: price 5',
      '1.5 s closed (code 1006)',
    ]);
    expect(lesson.verdict()).toContain('Right: 0.');
    expect(lesson.verdict()).toContain('Turn the switch on to write your own reconnect.');
  });

  it('reconnects twice from the page, with growing waits', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(2);

    await lesson.run();
    await lesson.settle(4200);

    expect(lesson.lines()).toEqual([
      '0.0 s connected',
      '0.0 s sent: watch',
      '0.0 s got: watching',
      '0.6 s got: price 4',
      '1.2 s got: price 5',
      '1.5 s closed (code 1006)',
      '1.9 s connected again (try 1)',
      '1.9 s connected',
      '1.9 s sent: watch',
      '1.9 s got: watching',
      '2.4 s got: price 6',
      '2.7 s closed (code 1006)',
      '3.5 s connected again (try 2)',
      '3.5 s connected',
      '3.5 s sent: watch',
      '3.5 s got: watching',
    ]);
    expect(lesson.verdict()).toContain('Right: 2.');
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

  it('drops a run in progress when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();
    await lesson.settle(1600); // the drop happened, the line is closed
    expect(lesson.lines().length).toBeGreaterThan(0);

    await lesson.toggle();
    await lesson.settle(3000);

    // A new round drew an empty stage: the dropped run connected nothing more.
    expect(lesson.lines()).toEqual([]);
  });

  it('drops a run in progress when the lesson is destroyed', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(2);
    await lesson.run();
    await lesson.settle(2000);

    lesson.fixture.destroy();
    await lesson.settle(3000);

    // Nothing reconnects and no timers are left.
    expect(vi.getTimerCount()).toBe(0);
  });
});
