/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { Basket } from './basket';
import { TestWhatTheVisitorSees } from './test-what-the-visitor-sees';

const slug = 'test-what-the-visitor-sees';

async function render() {
  const fixture = TestBed.createComponent(TestWhatTheVisitorSees);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    host,
    click,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: () => click('.run'),
    screens: () => [...host.querySelectorAll('.demo p')].map((p) => p.textContent?.trim()),
    results: () => [...host.querySelectorAll('.checks li')].map((li) => li.textContent?.trim()),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('Test what the visitor sees', () => {
  afterEach(() => localStorage.clear());

  it('shows two empty baskets and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.screens()).toEqual(['In your basket: 0', 'In your basket: 0']);
    expect([lesson.runDisabled(), lesson.verdict(), lesson.results()]).toEqual([true, '', []]);
  });

  it('passes both baskets when the check looks inside the class', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It is 0.');
    expect(lesson.results()).toEqual(['Basket A: passes', 'Basket B: passes']);
  });

  it('fails the broken basket when the check presses and reads', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.results()).toEqual(['Basket A: passes', 'Basket B: fails']);
    expect(lesson.screens()).toEqual(['In your basket: 1', 'In your basket: 0']);
  });

  it('starts again with empty baskets when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked(), lesson.results()]).toEqual(['', 0, []]);
    expect(lesson.screens()).toEqual(['In your basket: 0', 'In your basket: 0']);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('shows its two tests exactly as they run', async () => {
    const lesson = await render();
    const shown = [...lesson.host.querySelectorAll('.code .pair app-code-sample code')].map(
      (code) => code.textContent?.trim(),
    );
    const source = (file: string) =>
      readFileSync(`src/app/lessons/test-what-the-visitor-sees/${file}`, 'utf8').trim();

    expect(shown).toEqual([source('inside.spec.ts'), source('basket.spec.ts')]);
  });
});

// What "In depth" says.
describe('Test what the visitor sees: the claims', () => {
  it('has not drawn the click yet until whenStable() answers', async () => {
    const fixture = TestBed.createComponent(Basket);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();

    page.querySelector('button')!.click();
    expect(page.querySelector('p')?.textContent).toBe('In your basket: 0');
    await fixture.whenStable();

    expect(page.querySelector('p')?.textContent).toBe('In your basket: 1');
  });

  it('runs in jsdom, which lays nothing out', async () => {
    const fixture = TestBed.createComponent(Basket);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();

    expect(navigator.userAgent).toContain('jsdom');
    expect(fixture.nativeElement.querySelector('button').getBoundingClientRect().width).toBe(0);
    fixture.nativeElement.remove();
  });
});
