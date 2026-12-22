import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { SwapTheClass } from './swap-the-class';

async function render() {
  const fixture = TestBed.createComponent(SwapTheClass);
  fixture.componentRef.setInput('slug', 'swap-the-class');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    host,
    switchRecipe: () => click('input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    pay: () => click('[data-part="checkout"] button'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    written: () => clean(host.querySelector('[data-part="checkout"] output')),
    audit: () => [...host.querySelectorAll('[data-part="audit"] li')].map((line) => clean(line)),
    code: () => [...host.querySelectorAll('.code code')].map((code) => code.textContent).join('\n'),
    marked: () => host.querySelector('.code mark')?.textContent,
  };
}

async function ran(alias: boolean, guess: number) {
  const lesson = await render();
  if (alias) await lesson.switchRecipe();
  await lesson.predict(guess);
  await lesson.run();
  return lesson;
}

describe('Swap the class, keep the name', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.written()).toBeUndefined();

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('with useClass, Angular makes a second AuditLogger: the audit screen sees nothing', async () => {
    const lesson = await ran(false, 1);

    expect(lesson.verdict()).toContain('You said 1. Angular made 2.');
    await lesson.pay();
    expect(lesson.written()).toBe('1 line written');
    expect(lesson.audit()).toEqual(['Nothing yet']);
  });

  it('with useExisting, there is one AuditLogger: the audit screen sees the payment', async () => {
    const lesson = await ran(true, 1);

    expect(lesson.verdict()).toContain('Right: 1.');
    await lesson.pay();
    await lesson.pay();
    expect(lesson.written()).toBe('2 lines written');
    expect(lesson.audit()).toEqual(['Paid order 1', 'Paid order 2']);
  });

  it('starts each run with an empty log', async () => {
    const lesson = await ran(true, 1);
    await lesson.pay();

    await lesson.run();

    expect(lesson.audit()).toEqual(['Nothing yet']);
  });

  it('marks the provider line that is in use', async () => {
    const lesson = await render();

    expect(lesson.marked()).toBe('{ provide: Logger, useClass: AuditLogger }');
    await lesson.switchRecipe();
    expect(lesson.marked()).toBe('{ provide: Logger, useExisting: AuditLogger }');
    expect(lesson.code()).not.toContain('useClass');
  });

  it('asks for a new prediction when the recipe changes', async () => {
    const lesson = await ran(false, 2);

    await lesson.switchRecipe();

    expect(lesson.verdict()).toBe('');
    expect(lesson.written()).toBeUndefined();
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after a run', async () => {
    const lesson = await render();
    await lesson.predict(2);
    expect(TestBed.inject(Progress).isDone('swap-the-class')).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone('swap-the-class')).toBe(true);
  });
});
