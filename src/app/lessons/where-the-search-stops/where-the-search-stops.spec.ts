import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhereTheSearchStops } from './where-the-search-stops';

async function render() {
  const fixture = TestBed.createComponent(WhereTheSearchStops);
  fixture.componentRef.setInput('slug', 'where-the-search-stops');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    useViewProviders: () => click('input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    answers: () => [...host.querySelectorAll('[data-lookup]')].map((line) => clean(line)),
    code: () => [...host.querySelectorAll('.code code')].map((code) => code.textContent).join('\n'),
    marked: () => host.querySelector('.code mark')?.textContent,
  };
}

async function ran(viewProviders: boolean, guess: number) {
  const lesson = await render();
  if (viewProviders) await lesson.useViewProviders();
  await lesson.predict(guess);
  await lesson.run();
  return lesson;
}

describe('Where the search starts and stops', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before the field asks', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.answers()).toEqual([]);

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('with providers, self and host find nothing', async () => {
    const lesson = await ran(false, 3);

    expect(lesson.verdict()).toContain('You said 3. They found 2.');
    expect(lesson.answers()).toEqual([
      'inject(DENSITY) compact',
      'self: true null',
      'skipSelf: true compact',
      'host: true null',
    ]);
  });

  it('with viewProviders, host finds it too', async () => {
    const lesson = await ran(true, 3);

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.answers()).toEqual([
      'inject(DENSITY) compact',
      'self: true null',
      'skipSelf: true compact',
      'host: true compact',
    ]);
    expect(lesson.marked()).toBe("viewProviders: [{ provide: DENSITY, useValue: 'compact' }],");
  });

  it('asks for a new prediction when the card changes', async () => {
    const lesson = await ran(false, 2);
    expect(lesson.marked()).toBe("providers: [{ provide: DENSITY, useValue: 'compact' }],");

    await lesson.useViewProviders();

    expect(lesson.verdict()).toBe('');
    expect(lesson.answers()).toEqual([]);
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after a run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone('where-the-search-stops')).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone('where-the-search-stops')).toBe(true);
  });
});
