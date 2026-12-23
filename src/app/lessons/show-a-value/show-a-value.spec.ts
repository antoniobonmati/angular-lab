/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { ShowAValue } from './show-a-value';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/show-a-value/${file}`, 'utf8').trim();

const slug = 'show-a-value';

async function render() {
  const fixture = TestBed.createComponent(ShowAValue);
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

@Component({ templateUrl: './expressions.html' })
class Expressions {
  protected readonly name = 'Ada';
  protected readonly price = 4;
  protected readonly quantity = 3 as number;
}

describe('Show a value', () => {
  afterEach(() => localStorage.clear());

  it('shows the tags as text, not as bold, and saves progress', async () => {
    const lesson = await render();
    const drawn = () => lesson.host.querySelector('[stage] app-greeting p');

    expect(lesson.runDisabled()).toBe(true);
    expect(drawn()).toBeNull();
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(drawn()?.textContent).toBe('Hello, <b>Ada</b>');
    expect(lesson.host.querySelector('[stage] app-greeting b')).toBeNull();
    expect(lesson.verdict()).toBe('Right: 2.');
    expect(lesson.done()).toBe(true);
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(1);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 1. The answer is 2.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('greeting.ts')]);
  });

  it('works out the small pieces of JavaScript the code section shows', async () => {
    const fixture = TestBed.createComponent(Expressions);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    expect([...host.querySelectorAll('p')].map((p) => p.textContent)).toEqual([
      'ADA',
      'Total: 12',
      'apples',
    ]);
    expect((await render()).code('.code')).toContain(source('expressions.html'));
  });
});
