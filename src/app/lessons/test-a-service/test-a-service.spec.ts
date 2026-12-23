/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { effect, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { Cart } from './cart';
import { TestAService } from './test-a-service';

const slug = 'test-a-service';

async function render() {
  const fixture = TestBed.createComponent(TestAService);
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
    results: () =>
      [...host.querySelectorAll('.checks li')].map((li) =>
        li.textContent?.replace(/\s+/g, ' ').trim(),
      ),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('Test a service', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect([lesson.runDisabled(), lesson.verdict(), lesson.results()]).toEqual([true, '', []]);
  });

  it('counts 2 in the second check when both share one cart', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It is 2.');
    expect(lesson.results()).toEqual([
      'Test 1 adds “Emma”, expects 1, counts 1: passes',
      'Test 2 adds “Dracula”, expects 1, counts 2: fails',
    ]);
  });

  it('counts 1 when each check has an injector of its own', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.results()[1]).toBe('Test 2 adds “Dracula”, expects 1, counts 1: passes');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked(), lesson.results()]).toEqual(['', 0, []]);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('shows its tests exactly as they run', async () => {
    const lesson = await render();
    const shown = (area: string) =>
      [...lesson.host.querySelectorAll(`${area} app-code-sample code`)].map((code) =>
        code.textContent?.trim(),
      );
    const source = (file: string) =>
      readFileSync(`src/app/lessons/test-a-service/${file}`, 'utf8').trim();

    expect(shown('.code .pair')).toEqual([source('shared-cart.spec.ts'), source('cart.spec.ts')]);
    expect(shown('.depth')).toContain(source('checkout.spec.ts'));
  });
});

// What "In depth" says.
describe('Test a service: the claims', () => {
  it('gives each test a service of its own', () => {
    const first = TestBed.inject(Cart);
    first.add('Emma');
    TestBed.resetTestingModule();

    const second = TestBed.inject(Cart);

    expect(second).not.toBe(first);
    expect(second.count()).toBe(0);
  });

  it('runs an effect only when the app ticks', () => {
    const count = signal(0);
    const seen: number[] = [];
    TestBed.runInInjectionContext(() => effect(() => seen.push(count())));

    expect(seen).toEqual([]);
    TestBed.tick();
    count.set(1);
    TestBed.tick();

    expect(seen).toEqual([0, 1]);
  });
});
