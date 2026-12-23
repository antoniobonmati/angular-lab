/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { AttributeOrProperty } from './attribute-or-property';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/attribute-or-property/${file}`, 'utf8').trim();

const slug = 'attribute-or-property';

async function render() {
  const fixture = TestBed.createComponent(AttributeOrProperty);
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

@Component({ templateUrl: './bindings.html' })
class Bindings {
  protected readonly city = 'London';
  protected readonly website = 'https://angular.dev';
  id: number | null = 7;
  protected readonly soldOut = true;
  protected readonly width = 200;
}

describe('Attribute or property?', () => {
  afterEach(() => localStorage.clear());

  it('leaves only the button bound with [disabled] enabled, and saves progress', async () => {
    const lesson = await render();
    const buttons = () => [
      ...lesson.host.querySelectorAll<HTMLButtonElement>('[stage] app-buttons button'),
    ];

    expect(lesson.runDisabled()).toBe(true);
    expect(buttons()).toEqual([]);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(1);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(buttons().map((b) => [b.textContent?.trim(), b.disabled])).toEqual([
      ['One', true],
      ['Two', false],
      ['Three', true],
    ]);
    expect(buttons().map((b) => b.getAttribute('disabled'))).toEqual(['false', null, 'false']);
    expect(lesson.verdict()).toBe('Right: 1.');
    expect(lesson.done()).toBe(true);
  });

  it('says so when the prediction was wrong', async () => {
    const lesson = await render();

    await lesson.predict(3);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 3. Only 1 can be pressed.');
  });

  it('shows the code that the stage runs, before the question', async () => {
    const lesson = await render();

    expect(lesson.code('[setup]')).toEqual([source('buttons.ts')]);
  });

  it('binds properties, attributes, classes and styles as the lesson says', async () => {
    const fixture = TestBed.createComponent(Bindings);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const input = host.querySelector('input')!;
    const row = host.querySelector('p')!;

    expect(input.value).toBe('London');
    expect(input.getAttribute('value')).toBeNull();
    expect(host.querySelector('a')?.getAttribute('href')).toBe('https://angular.dev');
    expect(row.getAttribute('data-id')).toBe('7');
    expect(row.classList.contains('sold')).toBe(true);
    expect(row.style.width).toBe('200px');

    const without = TestBed.createComponent(Bindings);
    without.componentInstance.id = null;
    await without.whenStable();
    expect((without.nativeElement as HTMLElement).querySelector('p')?.hasAttribute('data-id')).toBe(
      false,
    );

    const lesson = await render();
    expect(lesson.code('.code')).toContain(source('bindings.html'));
  });

  it('keeps the value attribute as the starting text when the property changes', () => {
    const holder = document.createElement('div');
    holder.innerHTML = '<input value="Ada">';
    const input = holder.querySelector('input')!;

    input.value = 'Grace';

    expect(input.getAttribute('value')).toBe('Ada');
    expect(input.value).toBe('Grace');
  });
});
