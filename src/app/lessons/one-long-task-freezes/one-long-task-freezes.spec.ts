import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { OneLongTaskFreezes } from './one-long-task-freezes';

const slug = 'one-long-task-freezes';

async function render() {
  const fixture = TestBed.createComponent(OneLongTaskFreezes);
  fixture.componentRef.setInput('slug', slug);
  const settle = async () => {
    await fixture.whenStable();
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

describe('Why does one slow task freeze the page?', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.host.textContent).toContain('freezes this page for 0.6 seconds');

    await lesson.predict(0);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('lets nothing happen while one task works for 600 ms', async () => {
    const lesson = await render();
    await lesson.predict(3);
    const started = performance.now();

    await lesson.run();
    await lesson.done('You said 3. It was 0.');

    expect(performance.now() - started).toBeGreaterThanOrEqual(600);
    expect(performance.now() - started).toBeLessThan(2000);
    const when = lesson
      .all('.demo li')
      .map((line) => Number(/after (\d+) ms/.exec(line ?? '')![1]));
    expect(when).toHaveLength(3);
    expect(Math.min(...when)).toBeGreaterThanOrEqual(600);
    expect(lesson.all('.demo .seen')).toEqual(['“Working…” was in the page during the work: no']);
  });

  it('lets all three happen when the work is split into pieces', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();
    await lesson.done('Right: 3.');

    expect(lesson.all('.demo li')).toHaveLength(3);
    expect(lesson.all('.demo .seen')).toEqual(['“Working…” was in the page during the work: yes']);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();
    await lesson.done('Right: 0.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });
});
