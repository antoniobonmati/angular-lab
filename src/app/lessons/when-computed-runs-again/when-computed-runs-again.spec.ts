import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhenComputedRunsAgain } from './when-computed-runs-again';

const slug = 'when-computed-runs-again';

async function render() {
  const fixture = TestBed.createComponent(WhenComputedRunsAgain);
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
    cart: () => clean(host.querySelector('.demo .total')),
    runs: () => clean(host.querySelector('.demo .runs')),
    add: () => click('.demo .add'),
    takeOff: () => click('.demo .less'),
  };
}

describe('When does a computed run again?', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(0);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('does not run the message again while free stays true', async () => {
    const lesson = await render();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 0.');
    expect(lesson.verdict()).toContain('free ran 3 times');
    expect(lesson.cart()).toBe('Total: 43. Free delivery.');
    expect(lesson.runs()).toBe('Runs so far: free 4, message 1.');
  });

  it('runs the message every time when free returns a new object', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 0. It ran 3 times.');
    expect(lesson.runs()).toBe('Runs so far: free 4, message 4.');
  });

  it('runs the message once more when the answer of free really changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();

    await lesson.takeOff();

    expect(lesson.cart()).toBe('Total: 23. Delivery costs 5.');
    expect(lesson.runs()).toBe('Runs so far: free 5, message 2.');
  });

  it('gives the same answer on a second run', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();
    await lesson.takeOff();

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 0.');
    expect(lesson.runs()).toBe('Runs so far: free 4, message 1.');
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
