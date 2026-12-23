import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { TwoInjectorTrees } from './two-injector-trees';

async function render() {
  const fixture = TestBed.createComponent(TwoInjectorTrees);
  fixture.componentRef.setInput('slug', 'two-injector-trees');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    askEnvironment: () => click('input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    badge: () => [...host.querySelectorAll('[data-setting]')].map((line) => clean(line)),
    code: () => [...host.querySelectorAll('.code code')].map((code) => code.textContent).join('\n'),
  };
}

describe('Two injector trees, one lookup', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it creates the badge', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.badge()).toEqual([]);

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('inject() asks the card first, although the badge was given an injector', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It got 1.');
    expect(lesson.badge()).toEqual([
      'size: small, from the card',
      'tone: quiet, from the card',
      'motion: bouncy, from the injector',
    ]);
  });

  it('the badge’s EnvironmentInjector never asks the card', async () => {
    const lesson = await render();
    await lesson.askEnvironment();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.badge()).toEqual([
      'size: large, from the injector',
      'tone: loud, from the injector',
      'motion: bouncy, from the injector',
    ]);
    expect(lesson.code()).toContain('inject(EnvironmentInjector)');
  });

  it('shows one badge however often it runs', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();
    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.badge().length).toBe(3);
  });

  it('asks for a new prediction when the way of asking changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    await lesson.askEnvironment();

    expect(lesson.verdict()).toBe('');
    expect(lesson.badge()).toEqual([]);
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after a run', async () => {
    const lesson = await render();
    await lesson.predict(2);
    expect(TestBed.inject(Progress).isDone('two-injector-trees')).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone('two-injector-trees')).toBe(true);
  });
});
