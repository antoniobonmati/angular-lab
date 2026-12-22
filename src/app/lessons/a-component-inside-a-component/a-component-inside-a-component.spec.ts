/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Progress } from '../../progress';
import { AComponentInsideAComponent } from './a-component-inside-a-component';
import { Review } from './review';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/a-component-inside-a-component/${file}`, 'utf8').trim();

const slug = 'a-component-inside-a-component';

async function render() {
  const fixture = TestBed.createComponent(AComponentInsideAComponent);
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

describe('A component inside a component', () => {
  afterEach(() => localStorage.clear());

  it('draws three stars for each of the two reviews, and saves progress', async () => {
    const lesson = await render();
    const stars = () =>
      [...lesson.host.querySelectorAll('[stage] app-review')].map(
        (review) => review.querySelectorAll('app-star').length,
      );

    expect(lesson.runDisabled()).toBe(true);
    expect(stars()).toEqual([]);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(6);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(stars()).toEqual([3, 3]);
    expect(lesson.host.querySelector('[stage] app-star')?.textContent).toBe('★');
    expect(lesson.verdict()).toBe('Right: 6.');
    expect(lesson.done()).toBe(true);
    // Each tag is its own object of the class.
    const reviews = lesson.fixture.debugElement.queryAll(By.directive(Review));
    expect(reviews.length).toBe(2);
    expect(reviews[0]?.componentInstance).not.toBe(reviews[1]?.componentInstance);
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(3);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 3. There are 6.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('star.ts'), source('review.ts')]);
  });
});
