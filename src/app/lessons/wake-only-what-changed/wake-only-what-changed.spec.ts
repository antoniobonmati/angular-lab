import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { runInsertedScripts } from '../the-page-is-html-then-it-wakes-up/browser';
import { WakeOnlyWhatChanged } from './wake-only-what-changed';

const slug = 'wake-only-what-changed';

async function render() {
  const fixture = TestBed.createComponent(WakeOnlyWhatChanged);
  fixture.componentRef.setInput('slug', slug);
  const host: HTMLElement = fixture.nativeElement;
  document.body.append(host);
  await fixture.whenStable();
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const all = (selector: string) =>
    [...host.querySelectorAll(selector)].map((found) => clean(found));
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
      await vi.waitFor(() => expect(verdict()).not.toBe(''), { timeout: 3000 });
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    today: () => clean(host.querySelector('.demo .today')),
    prices: () => all('.demo .price'),
    chosen: () => all('.demo .chosen'),
    awake: () => clean(host.querySelector('.awake')),
    press: (name: string) =>
      [...host.querySelectorAll<HTMLButtonElement>('.demo button')]
        .find((button) => button.textContent?.includes(name))!
        .click(),
  };
}

describe('Wake only what changed', () => {
  let stopRunning: () => void;
  beforeEach(() => (stopRunning = runInsertedScripts()));

  afterEach(() => {
    stopRunning();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('asks for a prediction before there is a page', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.today()).toBeUndefined();

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('wakes no card when the price they show changes, and they keep the old one', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It was 0.');
    expect(lesson.today()).toBe('4');
    expect(lesson.prices()).toEqual(['3', '3', '3']);
    expect(lesson.awake()).toBe('Cards awake: none');

    // A card that wakes later shows the price of today.
    lesson.press('Tea');
    await vi.waitFor(() => expect(lesson.prices()).toEqual(['4', '3', '3']), { timeout: 3000 });
    await vi.waitFor(() => expect(lesson.awake()).toBe('Cards awake: Tea'));
  });

  it('wakes only the card that is pressed, and counts that press', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.awake()).toBe('Cards awake: Coffee');
    expect(lesson.chosen()).toEqual(['0', '1', '0']);
  });

  it('starts from a sleeping page on a second run', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);
    await lesson.run();

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.chosen()).toEqual(['0', '1', '0']);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.today()).toBeUndefined();
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
