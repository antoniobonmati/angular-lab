/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { TellTheParentSomethingHappened } from './tell-the-parent-something-happened';
import { CloseButton } from './close-button';
import { Dish } from './dish';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/tell-the-parent-something-happened/${file}`, 'utf8').trim();

const slug = 'tell-the-parent-something-happened';

async function render() {
  const fixture = TestBed.createComponent(TellTheParentSomethingHappened);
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
  imports: [Dish],
  template: `
    <div (liked)="heard.push('around')">
      <app-dish name="Soup" (likd)="heard.push('misspelled')" />
    </div>
  `,
})
class Around {
  readonly heard: string[] = [];
}

describe('Tell the parent something happened', () => {
  afterEach(() => localStorage.clear());

  it('counts only the dish that is listened to, and saves progress', async () => {
    const lesson = await render();
    const lines = () => lesson.text('[stage] app-menu p');

    expect(lesson.runDisabled()).toBe(true);
    expect(lines()).toEqual(['Likes: 0', 'Last liked: nothing yet']);
    expect(lesson.host.querySelector('[stage] .demo')?.hasAttribute('inert')).toBe(true);

    await lesson.predict(1);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(lines()).toEqual(['Likes: 1', 'Last liked: Soup']);
    expect(lesson.verdict()).toBe('Right: 1.');
    expect(lesson.done()).toBe(true);

    await lesson.press('Like Salad');
    expect(lines()).toEqual(['Likes: 1', 'Last liked: Soup']);
    await lesson.press('Like Soup');
    expect(lines()).toEqual(['Likes: 2', 'Last liked: Soup']);
    await lesson.run();
    expect(lines()).toEqual(['Likes: 2', 'Last liked: Soup']);
    expect(lesson.verdict()).toBe('Right: 1.');
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(2);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 2. The menu counts 1.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('dish.ts'), source('menu.ts')]);
  });

  it('announces without a value, as the code section shows', async () => {
    const fixture = TestBed.createComponent(CloseButton);
    let closed = 0;
    fixture.componentInstance.closed.subscribe(() => closed++);
    await fixture.whenStable();

    fixture.nativeElement.querySelector('button').click();

    expect(closed).toBe(1);
    expect((await render()).code('.code')).toEqual([source('close-button.ts')]);
  });

  it('is heard only on the child’s own tag, by its exact name', async () => {
    const fixture = TestBed.createComponent(Around);
    await fixture.whenStable();

    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();

    expect(fixture.componentInstance.heard).toEqual([]);
  });
});
