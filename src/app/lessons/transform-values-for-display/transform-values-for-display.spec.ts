import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { TransformValuesForDisplay } from './transform-values-for-display';

const slug = 'transform-values-for-display';

async function render() {
  const fixture = TestBed.createComponent(TransformValuesForDisplay);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    host,
    click,
    run: () => click('.run'),
    toggle: () => click('.switch input'),
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    selling: () => clean(host.querySelector('.demo .selling')),
    prices: () => [...host.querySelectorAll('.demo output')].map((price) => clean(price)),
  };
}

describe('Transform values for display', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('changes no price when the pipe asks for the currency itself', async () => {
    const lesson = await render();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 0.');
    expect(lesson.selling()).toBe('Selling in £');
    expect(lesson.prices()).toEqual(['€4', '€6', '€9']);
  });

  it('changes all three when the template passes the currency', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 0. 3 changed.');
    expect(lesson.prices()).toEqual(['£4', '£6', '£9']);

    await lesson.click('.demo button');
    expect(lesson.prices()).toEqual(['€4', '€6', '€9']);
  });

  it('starts in euros again on a second run', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 0.');
    expect(lesson.selling()).toBe('Selling in £');
  });

  it('draws a new shop even when Run comes before the page caught up', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);
    await lesson.run();

    // No waiting: the switch twice, the prediction and Run arrive before Angular renders.
    const click = (selector: string) => lesson.host.querySelector<HTMLElement>(selector)!.click();
    click('.switch input');
    click('.switch input');
    click('input[name="prediction"][value="3"]');
    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.prices()).toEqual(['£4', '£6', '£9']);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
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
