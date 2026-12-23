/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { TwoComponentsOneService } from './two-components-one-service';
import { Basket } from './basket';
import { BasketCount } from './basket-count';
import { Shop } from './shop';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/two-components-one-service/${file}`, 'utf8').trim();

const slug = 'two-components-one-service';

async function render() {
  const fixture = TestBed.createComponent(TwoComponentsOneService);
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

@Component({
  imports: [BasketCount, Shop],
  template: '<app-basket-count /><app-shop /><app-basket-count />',
})
class ThreeParts {}

describe('Two components, one service', () => {
  afterEach(() => localStorage.clear());

  it('counts in one component what the other added, and saves progress', async () => {
    const lesson = await render();
    const count = () => lesson.text('[stage] app-basket-count p');

    expect(lesson.runDisabled()).toBe(true);
    expect(count()).toEqual(['In the basket: 0']);
    expect(lesson.host.querySelector('[stage] .demo')?.hasAttribute('inert')).toBe(true);

    await lesson.predict(2);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(count()).toEqual(['In the basket: 2']);
    expect(TestBed.inject(Basket).fruits()).toEqual(['Apple', 'Pear']);
    expect(lesson.verdict()).toBe('Right: 2.');
    expect(lesson.done()).toBe(true);

    await lesson.press('Add an apple');
    expect(count()).toEqual(['In the basket: 3']);
    await lesson.run();
    expect(count()).toEqual(['In the basket: 3']);
    expect(lesson.verdict()).toBe('Right: 2.');
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(0);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 0. It shows 2.');
  });

  it('starts with an empty basket when the visitor comes back', async () => {
    TestBed.inject(Basket).add('Apple');

    const lesson = await render();

    expect(lesson.text('[stage] app-basket-count p')).toEqual(['In the basket: 0']);
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([
      source('basket.ts'),
      source('shop.ts'),
      source('basket-count.ts'),
    ]);
  });

  it('updates every component that reads the service', async () => {
    const fixture = TestBed.createComponent(ThreeParts);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    host.querySelector('button')?.click();
    await fixture.whenStable();

    expect([...host.querySelectorAll('p')].map((p) => p.textContent)).toEqual([
      'In the basket: 1',
      'In the basket: 1',
    ]);
  });
});
