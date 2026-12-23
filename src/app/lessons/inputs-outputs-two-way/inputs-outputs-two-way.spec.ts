import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { InputsOutputsTwoWay } from './inputs-outputs-two-way';

const slug = 'inputs-outputs-two-way';

async function render() {
  const fixture = TestBed.createComponent(InputsOutputsTwoWay);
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
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    rows: () => [...host.querySelectorAll('.rows li')].map((row) => clean(row)),
    pages: () => [...host.querySelectorAll('.demo output')].map((output) => clean(output)),
  };
}

describe('Inputs, outputs and two-way values', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('fires pageChange only for the write of the pager that changes the page', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.rows()).toEqual([
      'Next, in the pager fired',
      'Jump to 5, in the book did not fire',
      'Go to 5, in the pager did not fire',
    ]);
    // The pager's page, the book's page and the count.
    expect(lesson.pages()).toEqual(['5', '5', '1']);
  });

  it('keeps working by hand after the run', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    expect(lesson.verdict()).toContain('You said 3. It fired 1 time.');

    await lesson.click('.demo .next');

    expect(lesson.pages()).toEqual(['6', '6', '2']);
  });

  it('starts from the first page again on a second run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    await lesson.run();

    expect(lesson.pages()).toEqual(['5', '5', '1']);
    expect(lesson.verdict()).toContain('Right: 1.');
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
