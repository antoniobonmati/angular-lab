import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { runInsertedScripts } from './browser';
import { ThePageIsHtmlThenItWakesUp } from './the-page-is-html-then-it-wakes-up';

const slug = 'the-page-is-html-then-it-wakes-up';

async function render() {
  const fixture = TestBed.createComponent(ThePageIsHtmlThenItWakesUp);
  fixture.componentRef.setInput('slug', slug);
  const host: HTMLElement = fixture.nativeElement;
  document.body.append(host);
  await fixture.whenStable();
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  return {
    host,
    verdict,
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''));
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    stages: () => [...host.querySelectorAll('[data-stage]')].map((stage) => clean(stage)),
    count: () => clean(host.querySelector('.demo output')),
    press: () => host.querySelector<HTMLButtonElement>('.demo button')!.click(),
  };
}

describe('The page is HTML, then it wakes up', () => {
  let stopRunning: () => void;
  beforeEach(() => (stopRunning = runInsertedScripts()));

  afterEach(() => {
    stopRunning();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('asks for a prediction before there is a page to wake', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.count()).toBeUndefined();

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('replays the three presses once the app has started, on the same button', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It was 3.');
    expect(lesson.stages()).toEqual([
      'Pressed 3 times before any code ran. The page showed 0.',
      'The app started. The page shows 3.',
      'The button is the one that was pressed: yes',
    ]);
    expect(lesson.count()).toBe('3');

    // It is a normal application from here on.
    lesson.press();
    await vi.waitFor(() => expect(lesson.count()).toBe('4'));
  });

  it('loses the presses without event replay, and still keeps the button', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 0.');
    expect(lesson.stages()).toEqual([
      'Pressed 3 times before any code ran. The page showed 0.',
      'The app started. The page shows 0.',
      'The button is the one that was pressed: yes',
    ]);
    lesson.press();
    await vi.waitFor(() => expect(lesson.count()).toBe('1'));
  });

  // This site replays events too, from a listener on its body: it must not get the demo's.
  it('keeps the presses inside the box, away from the page around it', async () => {
    const reached = vi.fn();
    document.body.addEventListener('click', reached);
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    reached.mockClear();

    lesson.press();

    expect(reached).not.toHaveBeenCalled();
    document.body.removeEventListener('click', reached);
  });

  it('gives the same result on a second run', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.count()).toBe('3');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.count()).toBeUndefined();
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(3);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
