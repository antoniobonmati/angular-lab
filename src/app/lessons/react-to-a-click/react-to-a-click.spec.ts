/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { Counter } from './counter';
import { ReactToAClick } from './react-to-a-click';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/react-to-a-click/${file}`, 'utf8').trim();

const slug = 'react-to-a-click';

async function render() {
  const fixture = TestBed.createComponent(ReactToAClick);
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

@Component({ templateUrl: './events.html' })
class Events {
  readonly runs: string[] = [];
  protected add() {
    this.runs.push('dblclick');
  }
  protected send() {
    this.runs.push('keydown');
  }
  protected search() {
    this.runs.push('input');
  }
}

@Component({ template: '<button type="button" (click)="add">Add</button>' })
class NoParentheses {
  ran = false;
  protected add() {
    this.ran = true;
  }
}

@Component({ template: '{{ count }}' })
class PlainField {
  count = 0;
}

describe('React to a click', () => {
  afterEach(() => localStorage.clear());

  it('runs add() once for each press and not when drawn, and saves progress', async () => {
    const lesson = await render();
    const drawn = () => lesson.host.querySelector('[stage] app-counter p')?.textContent;

    expect(lesson.runDisabled()).toBe(true);
    expect(drawn()).toBeUndefined();
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(drawn()).toBe('Runs of add(): 2');
    expect(lesson.verdict()).toBe('Right: 2.');
    expect(lesson.done()).toBe(true);

    // The visitor's own presses count too; the answer stays about the first two.
    await lesson.click('[stage] app-counter button');
    await lesson.run();
    expect(drawn()).toBe('Runs of add(): 3');
    expect(lesson.verdict()).toBe('Right: 2.');
  });

  it('has not run add() in a button that was only drawn', async () => {
    const fixture = TestBed.createComponent(Counter);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('p').textContent).toBe('Runs of add(): 0');
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(3);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 3. It ran 2 times.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('counter.ts')]);
  });

  it('listens to the events the code section shows', async () => {
    const fixture = TestBed.createComponent(Events);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const [button, first, second] = [...host.querySelectorAll<HTMLElement>('button, input')];
    const runs = () => fixture.componentInstance.runs;

    button!.dispatchEvent(new MouseEvent('dblclick'));
    first!.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    expect(runs()).toEqual(['dblclick']);
    first!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    second!.dispatchEvent(new Event('input'));
    expect(runs()).toEqual(['dblclick', 'keydown', 'input']);

    expect((await render()).code('.code')).toContain(source('events.html'));
  });

  it('does nothing when the parentheses of add() are left out', async () => {
    const fixture = TestBed.createComponent(NoParentheses);
    await fixture.whenStable();

    fixture.nativeElement.querySelector('button').click();

    expect(fixture.componentInstance.ran).toBe(false);
  });

  it('may leave the screen behind when a plain field changes', async () => {
    const fixture = TestBed.createComponent(PlainField);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    fixture.componentInstance.count = 5;
    await fixture.whenStable();

    expect(host.textContent).toBe('0');
  });
});
