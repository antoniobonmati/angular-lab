/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { AClassAndATemplate } from './a-class-and-a-template';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/a-class-and-a-template/${file}`, 'utf8').trim();

const slug = 'a-class-and-a-template';

async function render() {
  const fixture = TestBed.createComponent(AClassAndATemplate);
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

describe('A class and a template', () => {
  afterEach(() => localStorage.clear());

  it('shows only the values the template asks for, and saves progress', async () => {
    const lesson = await render();
    const drawn = () =>
      [...lesson.host.querySelectorAll('[stage] app-profile p')].map((p) => p.textContent);

    expect(lesson.runDisabled()).toBe(true);
    expect(drawn()).toEqual([]);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(drawn()).toEqual(['Name: Ada', 'City: London']);
    expect(lesson.host.querySelector('[stage] app-profile')?.textContent).not.toContain('Soup');
    expect(lesson.verdict()).toBe('Right: 2.');
    expect(lesson.done()).toBe(true);
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(3);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 3. The page shows 2.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('profile.ts')]);
  });
});
