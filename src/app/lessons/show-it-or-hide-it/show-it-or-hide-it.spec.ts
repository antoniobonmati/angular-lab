/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { Counter } from '../react-to-a-click/counter';
import { ShowItOrHideIt } from './show-it-or-hide-it';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/show-it-or-hide-it/${file}`, 'utf8').trim();

const slug = 'show-it-or-hide-it';

async function render() {
  const fixture = TestBed.createComponent(ShowItOrHideIt);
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

@Component({ templateUrl: './branches.html' })
class Branches {
  readonly points = signal(0);
}

@Component({
  imports: [Counter],
  template: `
    @if (open()) {
      <app-counter />
    }
    <app-counter [hidden]="!open()" />
  `,
})
class Forgets {
  readonly open = signal(true);
}

describe('Show it or hide it', () => {
  afterEach(() => localStorage.clear());

  it('has two paragraphs in the page for a non-member, and saves progress', async () => {
    const lesson = await render();
    const paragraphs = () =>
      [...lesson.host.querySelectorAll<HTMLElement>('[stage] app-account p')].map((p) => [
        p.textContent?.trim(),
        p.hidden,
      ]);
    const counted = () => lesson.host.querySelector('[stage] .note b')?.textContent;

    expect(lesson.runDisabled()).toBe(true);
    expect(paragraphs()).toEqual([]);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(paragraphs()).toEqual([
      ['Welcome to the shop.', false],
      ['Free delivery for you.', true],
    ]);
    expect(counted()).toBe('2');
    expect(lesson.verdict()).toBe('Right: 2.');
    expect(lesson.done()).toBe(true);

    await lesson.click('[stage] app-account button');
    expect(paragraphs()).toEqual([
      ['Welcome to the shop.', false],
      ['Free delivery for you.', false],
      ['Your points: 120', false],
    ]);
    expect(counted()).toBe('3');
    expect(lesson.verdict()).toBe('Right: 2.');

    await lesson.click('[stage] app-account button');
    expect(counted()).toBe('2');
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(1);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 1. There are 2.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('account.ts')]);
  });

  it('takes the branch the code section shows', async () => {
    const fixture = TestBed.createComponent(Branches);
    const shows = async (points: number) => {
      fixture.componentInstance.points.set(points);
      await fixture.whenStable();
      return fixture.nativeElement.textContent.trim();
    };

    expect(await shows(150)).toBe('Gold member');
    expect(await shows(20)).toBe('Member');
    expect(await shows(0)).toBe('Visitor');
    expect((await render()).code('.code')).toContain(source('branches.html'));
  });

  it('forgets what a component inside @if held, and keeps it with [hidden]', async () => {
    const fixture = TestBed.createComponent(Forgets);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const set = async (open: boolean) => {
      fixture.componentInstance.open.set(open);
      await fixture.whenStable();
    };
    const counts = () => [...host.querySelectorAll('app-counter p')].map((p) => p.textContent);

    host.querySelectorAll('button').forEach((button) => button.click());
    await set(false);
    await set(true);

    expect(counts()).toEqual(['Runs of add(): 0', 'Runs of add(): 1']);
  });
});
