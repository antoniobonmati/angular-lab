import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { FindWhatIsSlowFirst } from './find-what-is-slow-first';

const slug = 'find-what-is-slow-first';

async function render() {
  const fixture = TestBed.createComponent(FindWhatIsSlowFirst);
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
    run: () => click('.run'),
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    // Times differ from one machine to another, so they are cut off.
    measured: () =>
      [...host.querySelectorAll('[data-function]')].map((row) =>
        clean(row)?.replace(/, [\d.]+ ms$/, ''),
      ),
    selected: () => clean(host.querySelector('.demo .selected')),
  };
}

describe('Find what is slow first', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.measured()).toEqual([]);

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('finds that only the method in the template runs, for all 200 books', async () => {
    const lesson = await render();
    expect(lesson.selected()).toContain('Book 001');
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It was 1.');
    expect(lesson.measured()).toEqual([
      'sortBooks() did not run',
      'sumPrices() did not run',
      'priceLabel() ran for 200 books',
    ]);
    expect(lesson.selected()).not.toContain('Book 001');
  });

  it('runs none of the three once the labels are built in the computed list', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 0.');
    expect(lesson.measured()).toEqual([
      'sortBooks() did not run',
      'sumPrices() did not run',
      'priceLabel() did not run',
    ]);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    expect(lesson.verdict()).toContain('Right: 1.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.measured()).toEqual([]);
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
