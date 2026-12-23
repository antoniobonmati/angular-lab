/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { Fruits } from './fruits';
import { RepeatItForEveryItem } from './repeat-it-for-every-item';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/repeat-it-for-every-item/${file}`, 'utf8').trim();

const slug = 'repeat-it-for-every-item';

async function render() {
  const fixture = TestBed.createComponent(RepeatItForEveryItem);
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

@Component({ templateUrl: './numbered.html' })
class Numbered {
  protected readonly fruits = signal([
    { id: 1, name: 'Apple' },
    { id: 2, name: 'Banana' },
  ]);
}

@Component({
  template: `
    @for (name of names(); track $index) {
      <li>{{ name }}</li>
    }
  `,
})
class ByPosition {
  readonly names = signal(['Apple']);
}

describe('Repeat it for every item', () => {
  afterEach(() => localStorage.clear());

  it('creates one new <li> for the new fruit and keeps the others, and saves progress', async () => {
    const lesson = await render();
    const items = () => [...lesson.host.querySelectorAll('[stage] app-fruits li')];
    const names = () => items().map((li) => li.textContent?.trim());

    expect(lesson.runDisabled()).toBe(true);
    expect(names()).toEqual(['Apple', 'Banana', 'Cherry']);
    expect(lesson.verdict()).toBe('');
    const before = items();

    await lesson.predict(1);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(names()).toEqual(['Mango', 'Apple', 'Banana', 'Cherry']);
    expect(before.includes(items()[0]!)).toBe(false);
    expect(
      items()
        .slice(1)
        .every((li, index) => li === before[index]),
    ).toBe(true);
    expect(lesson.verdict()).toBe('Right: 1.');
    expect(lesson.done()).toBe(true);

    await lesson.run();
    expect(names()).toEqual(['Mango', 'Apple', 'Banana', 'Cherry']);
    expect(lesson.verdict()).toBe('Right: 1.');
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(4);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 4. Angular creates 1.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('fruits.ts')]);
  });

  it('says there is no fruit when the list is empty', async () => {
    const fixture = TestBed.createComponent(Fruits);
    fixture.componentInstance.fruits.set([]);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent.trim()).toBe('No fruit.');
  });

  it('numbers the items with $index, as the code section shows', async () => {
    const fixture = TestBed.createComponent(Numbered);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    expect([...host.querySelectorAll('li')].map((li) => li.textContent?.trim())).toEqual([
      '1. Apple',
      '2. Banana',
    ]);
    expect((await render()).code('.code')).toContain(source('numbered.html'));
  });

  it('rewrites the old elements when tracking by position', async () => {
    const fixture = TestBed.createComponent(ByPosition);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const first = host.querySelector('li')!;

    fixture.componentInstance.names.set(['Mango', 'Apple']);
    await fixture.whenStable();

    expect(host.querySelector('li')).toBe(first);
    expect(first.textContent).toBe('Mango');
  });

  it('warns in development when a list is updated with the same key twice', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const fixture = TestBed.createComponent(Fruits);
    await fixture.whenStable();
    fixture.componentInstance.fruits.set([
      { id: 1, name: 'Apple' },
      { id: 1, name: 'Pear' },
    ]);
    await fixture.whenStable();

    expect(warn.mock.calls.join()).toContain(
      'NG0955: The provided track expression resulted in duplicated keys',
    );
    warn.mockRestore();
  });

  it('does not follow a push into the old list', async () => {
    const fixture = TestBed.createComponent(Fruits);
    await fixture.whenStable();

    fixture.componentInstance.fruits().push({ id: 9, name: 'Kiwi' });
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('li').length).toBe(3);
  });
});
