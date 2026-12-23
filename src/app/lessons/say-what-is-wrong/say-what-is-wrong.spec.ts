/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';
import { Progress } from '../../progress';
import { SayWhatIsWrong } from './say-what-is-wrong';

const slug = 'say-what-is-wrong';

/** A file of this lesson, as it is on disk. */
const source = (file: string) => readFileSync(`src/app/lessons/${slug}/${file}`, 'utf8').trim();

/** The same, without the line that gives it the demo's look. */
const code = (file: string) => source(file).replace(/\n {2}styleUrls?: .*,/g, '');

async function render() {
  const fixture = TestBed.createComponent(SayWhatIsWrong);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () =>
    host.querySelector('.why h2')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  return {
    fixture,
    host,
    click,
    verdict,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''));
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    done: () => TestBed.inject(Progress).isDone(slug),
    box: () => host.querySelector<HTMLInputElement>('[stage] input:not([type="checkbox"])'),
    type: async (value: string) => {
      const box = host.querySelector<HTMLInputElement>('[stage] input:not([type="checkbox"])')!;
      box.value = value;
      box.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    },
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    code: (within: string) =>
      [...host.querySelectorAll(`${within} app-code-sample code`)].map((el) =>
        el.textContent?.trim(),
      ),
  };
}

let ruleRuns = 0;

@Component({ imports: [FormField], template: '<input [formField]="signup.name" />' })
class Ruled {
  readonly model = signal({ name: '', city: 'Rome' });
  readonly signup = form(this.model, (path) => {
    ruleRuns++;
    required(path.name);
  });
}

describe('Say what is wrong', () => {
  afterEach(() => localStorage.clear());

  it('finds one error before anybody touched the box, shows none, and saves progress', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    await lesson.predict(0);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 0. It has 1.');
    expect(lesson.text('[stage] .count')).toEqual(['Errors on the field: 1']);
    expect(lesson.text('[stage] .error')).toEqual([]);
    expect(lesson.box()?.getAttribute('aria-invalid')).toBe('false');
    expect(lesson.done()).toBe(true);
  });

  it('shows the message, linked to the box, once the visitor leaves it', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    expect(lesson.verdict()).toBe('Right: 1.');
    const box = lesson.box()!;

    box.dispatchEvent(new Event('blur'));
    await lesson.fixture.whenStable();

    const error = lesson.host.querySelector('[stage] .error')!;
    expect(error.textContent?.trim()).toBe('Enter your name.');
    expect([box.getAttribute('aria-invalid'), box.getAttribute('aria-describedby')]).toEqual([
      'true',
      error.id,
    ]);
    expect(box.labels?.[0].textContent?.trim()).toBe('Name');

    await lesson.type('Ada');
    expect(lesson.text('[stage] .error')).toEqual([]);
    expect(lesson.text('[stage] .count')).toEqual(['Errors on the field: 0']);
    expect(box.hasAttribute('aria-describedby')).toBe(false);
  });

  it('shows the code that the stage runs', async () => {
    const lesson = await render();
    expect(lesson.code('[setup]')).toEqual([code('name-field.ts')]);
  });

  it('runs the function that lists the rules once, and puts required on the box', async () => {
    ruleRuns = 0;
    const fixture = TestBed.createComponent(Ruled);
    await fixture.whenStable();
    const { signup } = fixture.componentInstance;
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    expect(input.required).toBe(true);
    expect([signup().valid(), signup.city().valid()]).toEqual([false, true]);
    signup.name().value.set('Ada');
    expect([signup().valid(), signup.name().valid()]).toEqual([true, true]);
    expect(ruleRuns).toBe(1);
  });
});
