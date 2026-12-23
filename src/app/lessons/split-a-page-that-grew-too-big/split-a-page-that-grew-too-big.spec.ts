/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { SplitAPageThatGrewTooBig } from './split-a-page-that-grew-too-big';
import { BigPage } from './big-page';
import { ShoppingPage } from './shopping-page';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/split-a-page-that-grew-too-big/${file}`, 'utf8').trim();

const slug = 'split-a-page-that-grew-too-big';

async function render() {
  const fixture = TestBed.createComponent(SplitAPageThatGrewTooBig);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    fixture,
    host,
    click,
    press: async (name: string) => {
      [...host.querySelectorAll<HTMLButtonElement>('[stage] button')]
        .find((button) => button.textContent?.trim() === name)
        ?.click();
      await fixture.whenStable();
    },
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    verdict: () => host.querySelector('.why h2')?.textContent?.trim() ?? '',
    done: () => TestBed.inject(Progress).isDone(slug),
    code: (within: string) =>
      [...host.querySelectorAll(`${within} app-code-sample code`)].map((code) =>
        code.textContent?.trim(),
      ),
  };
}

/** The text and buttons of a page, before and after pressing the first button. */
async function lived<T>(type: Type<T>) {
  const fixture = TestBed.createComponent(type);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const seen = () => [...host.querySelectorAll('p, button')].map((el) => el.textContent?.trim());
  const before = seen();
  host.querySelector('button')?.click();
  await fixture.whenStable();
  return [before, seen()];
}

describe('Split a page that grew too big', () => {
  afterEach(() => localStorage.clear());

  it('updates the count in one child after a press in the other, and saves progress', async () => {
    const lesson = await render();
    const total = () => lesson.text('[stage] app-shopping-total p');
    const list = () => lesson.text('[stage] app-shopping-list button');

    expect(lesson.runDisabled()).toBe(true);
    expect(total()).toEqual(['To buy: 3']);
    expect(list()).toEqual(['Bought Bread', 'Bought Milk', 'Bought Eggs']);
    expect(lesson.host.querySelector('[stage] .demo')?.hasAttribute('inert')).toBe(true);

    await lesson.predict(2);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(total()).toEqual(['To buy: 2']);
    expect(list()).toEqual(['Bought Milk', 'Bought Eggs']);
    expect(lesson.verdict()).toBe('Right: 2.');
    expect(lesson.done()).toBe(true);

    // Running again does not buy anything else.
    await lesson.run();
    expect(total()).toEqual(['To buy: 2']);
    await lesson.press('Bought Milk');
    expect(total()).toEqual(['To buy: 1']);
    expect(lesson.verdict()).toBe('Right: 2.');
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(3);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 3. It shows 2.');
  });

  it('shows the page the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('shopping-page.ts')]);
    expect(lesson.code('.code')).toEqual([
      source('big-page.ts'),
      source('shopping-total.ts'),
      source('shopping-list.ts'),
    ]);
  });

  it('looks and behaves the same as the one big component', async () => {
    const big = await lived(BigPage);

    expect(await lived(ShoppingPage)).toEqual(big);
    expect(big[1]).toEqual(['To buy: 2', 'Bought Milk', 'Bought Eggs']);
  });
});
