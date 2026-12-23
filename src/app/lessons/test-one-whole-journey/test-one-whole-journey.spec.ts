/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Progress } from '../../progress';
import { TestOneWholeJourney } from './test-one-whole-journey';

const slug = 'test-one-whole-journey';

async function render() {
  const fixture = TestBed.createComponent(TestOneWholeJourney);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  document.body.append(host);
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () =>
    host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  return {
    host,
    click,
    verdict,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    /** Presses Run and waits for the answer: the demo's router works in its own time. */
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''), { timeout: 4000 });
    },
    steps: () =>
      [...host.querySelectorAll('.checks li')].map((li) =>
        li.textContent?.replace(/\s+/g, ' ').trim(),
      ),
    demo: () => host.querySelector('.demo')?.textContent ?? '',
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
  };
}

describe('Test one whole journey', () => {
  afterEach(() => {
    localStorage.clear();
    document.body.innerHTML = '';
  });

  it('lists the three steps and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.steps()).toEqual(['Open the list', 'Press “Dune”', 'Press “Add to cart”']);
    expect([lesson.runDisabled(), lesson.verdict(), lesson.demo()]).toEqual([true, '', '']);
  });

  it('gets through 1 step of 3 while the link is wrong', async () => {
    const before = window.location.href;
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It is 1.');
    expect(lesson.steps()).toEqual([
      'Open the list: passes',
      'Press “Dune”: fails',
      'Press “Add to cart”: not reached',
    ]);
    expect(lesson.demo()).toContain('There is no page here.');
    expect(window.location.href).toBe(before);
  });

  it('gets through all 3 once the link is fixed', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.demo()).toContain('In your cart: 1');
  });

  it('starts again when the switch changes, with an empty cart', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked(), lesson.demo()]).toEqual(['', 0, '']);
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
    const shown = [...lesson.host.querySelectorAll('.code .pair app-code-sample code')].map(
      (code) => code.textContent?.trim(),
    );
    const source = (file: string) =>
      readFileSync(`src/app/lessons/test-one-whole-journey/${file}`, 'utf8').trim();

    expect(shown).toEqual([source('parts.spec.ts'), source('journey.spec.ts')]);
  });
});

// What "In depth" says.
describe('Test one whole journey: the claims', () => {
  it('fails a navigation to an address that no route matches', async () => {
    @Component({ template: '' })
    class Page {}
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '', component: Page }])] });

    await expect(TestBed.inject(Router).navigateByUrl('/book/1')).rejects.toThrow(/NG04002/);
  });
});
