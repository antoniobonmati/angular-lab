/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { CreateAndRunYourFirstApp } from './create-and-run-your-first-app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/create-and-run-your-first-app/${file}`, 'utf8').trim();

const slug = 'create-and-run-your-first-app';

async function render() {
  const fixture = TestBed.createComponent(CreateAndRunYourFirstApp);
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

describe('Create and run your first app', () => {
  afterEach(() => localStorage.clear());

  it('draws the new project’s page only after a prediction, and saves progress', async () => {
    const lesson = await render();
    const drawn = () =>
      [...lesson.host.querySelectorAll('[stage] app-root > *')].map((el) => el.textContent);

    expect(lesson.runDisabled()).toBe(true);
    expect(drawn()).toEqual([]);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(3);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(drawn()).toEqual(['Hello, my-first-app', 'Congratulations! Your app is running. 🎉']);
    expect(lesson.verdict()).toBe('Right: 3.');
    expect(lesson.done()).toBe(true);
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(1);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 1. The answer is 3.');
  });

  it('shows the code that the stage runs', async () => {
    const lesson = await render();
    const fromClass = source('new-project/app.ts');

    expect(lesson.code('.code')).toEqual(
      expect.arrayContaining([
        fromClass.slice(fromClass.indexOf('@Component')),
        source('new-project/app.html'),
      ]),
    );
  });
});
