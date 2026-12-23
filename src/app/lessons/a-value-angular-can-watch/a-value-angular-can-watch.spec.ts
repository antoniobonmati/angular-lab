/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { AValueAngularCanWatch } from './a-value-angular-can-watch';
import { PlainCount } from './plain-count';
import { steps } from './steps';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/a-value-angular-can-watch/${file}`, 'utf8').trim();

const slug = 'a-value-angular-can-watch';

async function render() {
  const fixture = TestBed.createComponent(AValueAngularCanWatch);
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

const later = () => new Promise((resolve) => setTimeout(resolve, 700));

@Component({
  selector: 'app-inner',
  template: '<button type="button" (click)="noop()">Inside</button>',
})
class Inner {
  protected noop(): void {
    return;
  }
}

@Component({
  imports: [Inner],
  template: '<p>{{ plain }} {{ watched() }}</p><app-inner />',
})
class Mixed {
  plain = 0;
  readonly watched = signal(0);
}

@Component({ selector: 'app-given', template: '<p>{{ plain }} {{ value() }}</p>' })
class Given {
  readonly value = input(0);
  plain = 0;
}

@Component({ imports: [Given], template: '<app-given [value]="value()" />' })
class Giver {
  readonly value = signal(0);
}

async function mount<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return { fixture, host, line: () => host.querySelector('p')?.textContent };
}

describe('A value Angular can watch', () => {
  afterEach(() => localStorage.clear());

  it('draws the signal and not the plain field after the timer, and saves progress', async () => {
    const lesson = await render();
    const lines = () => lesson.text('[stage] app-plain-count p, [stage] app-signal-count p');

    expect(lesson.runDisabled()).toBe(true);
    expect(lines()).toEqual(['Plain field: 0', 'Signal: 0']);
    expect(lesson.host.querySelector('[stage] .demo')?.hasAttribute('inert')).toBe(true);

    await lesson.predict(0);
    expect(lesson.done()).toBe(false);
    await lesson.run();
    expect(lesson.done()).toBe(true);

    await later();
    await lesson.fixture.whenStable();
    expect(lines()).toEqual(['Plain field: 0', 'Signal: 3']);
    expect(lesson.verdict()).toBe('Right: 0.');
    expect(lesson.host.querySelector('[stage] .demo')?.hasAttribute('inert')).toBe(false);

    // The field was 3 all along: a click in its component makes Angular read it again.
    await lesson.press('Add one to the field');
    expect(lines()).toEqual(['Plain field: 4', 'Signal: 3']);
    await lesson.run();
    await later();
    expect(lines()).toEqual(['Plain field: 4', 'Signal: 3']);
    expect(lesson.verdict()).toBe('Right: 0.');
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(3);
    await lesson.run();
    await later();
    await lesson.fixture.whenStable();

    expect(lesson.verdict()).toBe('You said 3. The line shows 0.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('plain-count.ts'), source('signal-count.ts')]);
  });

  it('reads, sets and updates a signal as the code section shows', async () => {
    expect(steps()).toBe(25);
    expect((await render()).code('.code')).toEqual([source('steps.ts')]);
  });

  it('leaves a plain field behind after a timer or a promise', async () => {
    const { fixture, line } = await mount(PlainCount);

    fixture.componentInstance.threeLater();
    await later();
    await fixture.whenStable();
    expect(line()).toBe('Plain field: 0');

    await Promise.resolve().then(() => (fixture.componentInstance.count = 7));
    await fixture.whenStable();
    expect(line()).toBe('Plain field: 0');
  });

  it('reads a plain field again after a click inside, or a signal the template reads', async () => {
    const { fixture, host, line } = await mount(Mixed);

    fixture.componentInstance.plain = 1;
    await fixture.whenStable();
    expect(line()).toBe('0 0');

    host.querySelector('button')?.click();
    await fixture.whenStable();
    expect(line()).toBe('1 0');

    fixture.componentInstance.plain = 2;
    fixture.componentInstance.watched.set(1);
    await fixture.whenStable();
    expect(line()).toBe('2 1');
  });

  it('reads a plain field again when the parent gives new data', async () => {
    const fixture = TestBed.createComponent(Giver);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const child = fixture.debugElement.children[0]!.componentInstance as Given;

    child.plain = 4;
    fixture.componentInstance.value.set(1);
    await fixture.whenStable();

    expect(host.textContent).toBe('4 1');
  });
});
