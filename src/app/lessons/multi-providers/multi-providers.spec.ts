import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { MultiProviders } from './multi-providers';

async function render() {
  const fixture = TestBed.createComponent(MultiProviders);
  fixture.componentRef.setInput('slug', 'multi-providers');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    host,
    registerInApp: () => click('input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    formats: () => [...host.querySelectorAll('[data-formats] li')].map((item) => clean(item)),
    code: () => [...host.querySelectorAll('.code code')].map((code) => code.textContent).join('\n'),
    marked: () => host.querySelector('.code mark')?.textContent,
  };
}

async function ran(inApp: boolean, guess: number) {
  const lesson = await render();
  if (inApp) await lesson.registerInApp();
  await lesson.predict(guess);
  await lesson.run();
  return lesson;
}

const PDF = "{ provide: EXPORT_FORMATS, useValue: 'PDF', multi: true }";

describe('Many values, one token', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.formats()).toEqual([]);

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('a value in the screen hides the two of the app', async () => {
    const lesson = await ran(false, 3);

    expect(lesson.verdict()).toContain('You said 3. The screen got 1.');
    expect(lesson.formats()).toEqual(['PDF']);
  });

  it('with all three in the app, the screen gets all three in order', async () => {
    const lesson = await ran(true, 3);

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.formats()).toEqual(['CSV', 'JSON', 'PDF']);
  });

  it('marks the PDF line wherever it is', async () => {
    const lesson = await render();

    expect(lesson.marked()).toBe(PDF);
    expect(lesson.code()).toContain("selector: 'app-report-screen',\n  providers:");

    await lesson.registerInApp();

    expect(lesson.marked()).toBe(PDF);
    expect(lesson.code()).not.toContain("selector: 'app-report-screen',\n  providers:");
  });

  it('asks for a new prediction when the line moves', async () => {
    const lesson = await ran(false, 1);

    await lesson.registerInApp();

    expect(lesson.verdict()).toBe('');
    expect(lesson.formats()).toEqual([]);
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after a run', async () => {
    const lesson = await render();
    await lesson.predict(2);
    expect(TestBed.inject(Progress).isDone('multi-providers')).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone('multi-providers')).toBe(true);
  });
});
