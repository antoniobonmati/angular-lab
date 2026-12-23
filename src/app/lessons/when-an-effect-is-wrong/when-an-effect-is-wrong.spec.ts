import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhenAnEffectIsWrong } from './when-an-effect-is-wrong';

const slug = 'when-an-effect-is-wrong';

async function render() {
  const fixture = TestBed.createComponent(WhenAnEffectIsWrong);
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
    lines: () => [...host.querySelectorAll('.demo li')].map((line) => clean(line)),
    count: () => clean(host.querySelector('.demo output')),
    add: () => click('.demo .add'),
  };
}

describe('When an effect is the wrong tool', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('writes one line for three changes when an effect writes the log', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It got 1.');
    expect(lesson.count()).toBe('3');
    expect(lesson.lines()).toEqual(['Count is 0', 'Count is 3']);
  });

  it('writes three lines when the method that changes the count writes them', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.lines()).toEqual(['Count is 1', 'Count is 2', 'Count is 3']);
  });

  it('gives the same answer on a second run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    await lesson.add();
    expect(lesson.lines()).toEqual(['Count is 0', 'Count is 3', 'Count is 6']);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.lines()).toEqual(['Count is 0', 'Count is 3']);
  });
  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
