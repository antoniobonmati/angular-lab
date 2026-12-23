import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhereDoesThisStateLive } from './where-does-this-state-live';

const slug = 'where-does-this-state-live';

async function render() {
  const fixture = TestBed.createComponent(WhereDoesThisStateLive);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const run = () => click('.run');
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  return {
    host,
    click,
    run,
    verdict,
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    boxes: () =>
      [...host.querySelectorAll<HTMLInputElement>('.demo input')].map((box) => box.value),
    panel: () => click('.demo .panel'),
    page: () => click('.leave'),
  };
}

describe('Where does this state live?', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('keeps the parent service and the root service when the panel closes', async () => {
    const lesson = await render();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.boxes()).toEqual(['', 'tea', 'tea']);
  });

  it('keeps only the root service when the whole page is left', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 2. It is 1.');
    expect(lesson.boxes()).toEqual(['', '', 'tea']);
  });

  it('lets the visitor close the panel and leave the page by hand', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();

    await lesson.panel();
    expect(lesson.boxes()).toEqual([]);
    await lesson.panel();
    expect(lesson.boxes()).toEqual(['', 'tea', 'tea']);
    await lesson.page();
    expect(lesson.boxes()).toEqual([]);
    await lesson.page();
    expect(lesson.boxes()).toEqual(['', '', 'tea']);
  });
  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(2);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
