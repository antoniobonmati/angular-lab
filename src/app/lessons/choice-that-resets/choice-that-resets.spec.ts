import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { ChoiceThatResets } from './choice-that-resets';

const slug = 'choice-that-resets';

async function render() {
  const fixture = TestBed.createComponent(ChoiceThatResets);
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
    picked: () => clean(host.querySelector('.demo input:checked')?.closest('label') ?? null),
    pick: (position: number) => click(`.demo label:nth-of-type(${position}) input`),
    reload: () => click('.demo .reload'),
    shorten: () => click('.demo .shorten'),
  };
}

describe('A choice that resets when its list changes', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('goes back to the first option when the list is loaded again', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.picked()).toBe('Post');
  });

  it('keeps Express when the computation looks at the previous choice', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It is 3.');
    expect(lesson.picked()).toBe('Express');
  });

  it('falls back to the first option when the choice is no longer in the list', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);
    await lesson.run();

    await lesson.shorten();

    expect(lesson.picked()).toBe('Post');
  });

  it('lets the visitor choose, and gives the same answer on a second run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    await lesson.pick(2);
    expect(lesson.picked()).toBe('Courier');

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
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
