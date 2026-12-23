/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhyChangingTheArrayDidNothing } from './why-changing-the-array-did-nothing';
import { Basket } from './basket';
import { NewArrays } from './new-arrays';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/why-changing-the-array-did-nothing/${file}`, 'utf8').trim();

const slug = 'why-changing-the-array-did-nothing';

async function render() {
  const fixture = TestBed.createComponent(WhyChangingTheArrayDidNothing);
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
  template: `
    <button type="button" (click)="push()">Push</button>
    <p>{{ fruits().length }} {{ counted() }}</p>
  `,
})
class PushInTemplate {
  readonly fruits = signal(['Apple']);
  readonly counted = computed(() => this.fruits().length);
  protected push() {
    this.fruits().push('Pear');
    this.fruits.set(this.fruits());
  }
}

describe('Why changing the array did nothing', () => {
  afterEach(() => localStorage.clear());

  it('does not draw the pushed pear until set() gets a new array, and saves progress', async () => {
    const lesson = await render();
    const fruits = () => lesson.text('[stage] app-basket li');

    expect(lesson.runDisabled()).toBe(true);
    expect(fruits()).toEqual(['Apple', 'Banana']);
    expect(lesson.host.querySelector('[stage] .demo')?.hasAttribute('inert')).toBe(true);

    await lesson.predict(2);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(fruits()).toEqual(['Apple', 'Banana']);
    expect(lesson.verdict()).toBe('Right: 2.');
    expect(lesson.done()).toBe(true);

    await lesson.press('Add a plum');
    expect(fruits()).toEqual(['Apple', 'Banana', 'Pear', 'Plum']);
    // Running again must not push a second pear.
    await lesson.run();
    await lesson.press('Add a plum');
    expect(fruits()).toEqual(['Apple', 'Banana', 'Pear', 'Plum', 'Plum']);
    expect(lesson.verdict()).toBe('Right: 2.');
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(3);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 3. The page shows 2.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('basket.ts')]);
  });

  it('holds the pear in the list although the page does not show it', async () => {
    const fixture = TestBed.createComponent(Basket);
    await fixture.whenStable();

    fixture.componentInstance.addPear();
    await fixture.whenStable();

    expect(fixture.componentInstance.fruits()).toEqual(['Apple', 'Banana', 'Pear']);
    expect(fixture.nativeElement.querySelectorAll('li').length).toBe(2);
  });

  it('follows the new arrays of the code section, adding and removing', async () => {
    const fixture = TestBed.createComponent(NewArrays);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    fixture.componentInstance.add('Pear');
    fixture.componentInstance.remove('Apple');
    await fixture.whenStable();

    expect(host.textContent).toBe('Banana, Pear');
    expect((await render()).code('.code')).toEqual([source('new-arrays.ts')]);
  });

  it('can look right after a click, while a computed value stays old', async () => {
    const fixture = TestBed.createComponent(PushInTemplate);
    await fixture.whenStable();

    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('p').textContent).toBe('2 1');
  });

  it('treats a push inside update() the same way', () => {
    const fruits = signal(['Apple']);
    const count = computed(() => fruits().length);
    expect(count()).toBe(1);

    fruits.update((list) => {
      list.push('Pear');
      return list;
    });

    expect(count()).toBe(1);
  });

  it('compares which array or object it is, not what is inside', () => {
    const fruits = signal(['Apple']);
    const book = signal({ title: 'Emma' });
    let runs = 0;
    const seen = computed(() => {
      runs++;
      return [fruits(), book()];
    });
    seen();

    book().title = 'Ulysses';
    book.set(book());
    seen();
    expect(runs).toBe(1);

    fruits.set(['Apple']);
    seen();
    expect(runs).toBe(2);
    book.set({ ...book() });
    seen();
    expect(runs).toBe(3);
  });
});
