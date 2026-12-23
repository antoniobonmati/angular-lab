import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { StreamsIntoSignals } from './streams-into-signals';

const slug = 'streams-into-signals';

async function render() {
  vi.useFakeTimers();
  const fixture = TestBed.createComponent(StreamsIntoSignals);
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
    done: (text: string) => vi.waitFor(() => expect(verdict()).toContain(text), { timeout: 4000 }),
  };
}

describe('Streams into signals', () => {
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

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('gives the last subscriber only the value the signal holds when its effect runs', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(1000);

    expect(lesson.all('.demo dd')).toEqual(['1, 2, 3', '3', '3']);
    expect(lesson.verdict()).toContain('You said 3. It was 1.');
  });

  it('gives it all three when they are sent 100 ms apart', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(1000);

    expect(lesson.all('.demo dd')).toEqual(['1, 2, 3', '3', '1, 2, 3']);
    expect(lesson.verdict()).toContain('Right: 3.');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    await lesson.settle(1000);
    expect(lesson.verdict()).toContain('Right: 1.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('gives the same answer on a second run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    await lesson.settle(1000);

    await lesson.run();
    await lesson.settle(1000);

    expect(lesson.verdict()).toContain('Right: 1.');
  });
});
