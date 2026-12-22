import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { PrivateToTheView } from './private-to-the-view';

const badges = ['template', 'projected'];

async function render() {
  const fixture = TestBed.createComponent(PrivateToTheView);
  fixture.componentRef.setInput('slug', 'private-to-the-view');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const badge = (name: string) => `[data-badge="${name}"]`;
  return {
    host,
    switchProviders: () => click('input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    add: (name: string) => click(`${badge(name)} button`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    card: () => clean(host.querySelector('[data-card] [data-own]')),
    uses: () => badges.map((name) => clean(host.querySelector(`${badge(name)} [data-uses]`))),
    counts: () => badges.map((name) => clean(host.querySelector(`${badge(name)} output`))),
    code: () => [...host.querySelectorAll('.code code')].map((code) => code.textContent).join('\n'),
    marked: () => host.querySelector('.code mark')?.textContent,
  };
}

async function ran(viewOnly: boolean, guess: number) {
  const lesson = await render();
  if (!viewOnly) await lesson.switchProviders();
  await lesson.predict(guess);
  await lesson.run();
  return lesson;
}

describe('Private to the view', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.uses()).toEqual([undefined, undefined]);

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('with viewProviders, the projected badge gets another store', async () => {
    const lesson = await ran(true, 1);

    expect(lesson.verdict()).toContain('You said 1. They got 2.');
    expect(lesson.card()).toBe('the card’s store');
    expect(lesson.uses()).toEqual(['uses the card’s store', 'uses root’s store']);

    await lesson.add('template');
    expect(lesson.counts()).toEqual(['1', '0']);
    await lesson.add('projected');
    await lesson.add('projected');
    expect(lesson.counts()).toEqual(['1', '2']);
  });

  it('with providers, all three share the card’s store', async () => {
    const lesson = await ran(false, 1);

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.uses()).toEqual(['uses the card’s store', 'uses the card’s store']);

    await lesson.add('projected');
    expect(lesson.counts()).toEqual(['1', '1']);
  });

  it('gives each run a new card', async () => {
    const lesson = await ran(true, 2);
    await lesson.add('template');

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.counts()).toEqual(['0', '0']);
  });

  it('marks the providers line that is in use', async () => {
    const lesson = await render();

    expect(lesson.marked()).toBe('viewProviders: [FilterStore],');
    await lesson.switchProviders();
    expect(lesson.marked()).toBe('providers: [FilterStore],');
    expect(lesson.code()).not.toContain('viewProviders');
  });

  it('asks for a new prediction when the card changes', async () => {
    const lesson = await ran(true, 2);

    await lesson.switchProviders();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.uses()).toEqual([undefined, undefined]);
  });

  it('counts the lesson as done after a run', async () => {
    const lesson = await render();
    await lesson.predict(2);
    expect(TestBed.inject(Progress).isDone('private-to-the-view')).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone('private-to-the-view')).toBe(true);
  });
});
