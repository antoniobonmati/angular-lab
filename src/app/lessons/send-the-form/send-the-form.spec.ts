/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Progress } from '../../progress';
import { SendTheForm } from './send-the-form';

const slug = 'send-the-form';

/** A file of this lesson, as it is on disk. */
const source = (file: string) => readFileSync(`src/app/lessons/${slug}/${file}`, 'utf8').trim();

/** The same, without the line that gives it the demo's look. */
const code = (file: string) => source(file).replace(/\n {2}styleUrls?: .*,/g, '');

async function render() {
  const fixture = TestBed.createComponent(SendTheForm);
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

@Component({
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="signup">
      <input [formField]="signup.name" />
      <input [formField]="signup.city" />
    </form>
  `,
})
class TwoFields {
  private readonly model = signal({ name: '', city: '' });
  arrive!: () => void;
  readonly signup = form(
    this.model,
    (path) => {
      required(path.name);
    },
    { submission: { action: () => new Promise<void>((resolve) => (this.arrive = resolve)) } },
  );
}

async function twoFields() {
  const fixture = TestBed.createComponent(TwoFields);
  await fixture.whenStable();
  const element: HTMLFormElement = fixture.nativeElement.querySelector('form');
  const submit = () => {
    const event = new Event('submit', { cancelable: true });
    element.dispatchEvent(event);
    return event;
  };
  return { component: fixture.componentInstance, element, submit };
}

describe('Send the form', () => {
  afterEach(() => localStorage.clear());

  it('does not run the send code for an empty box, and saves progress', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    await lesson.predict(1);
    expect(lesson.done()).toBe(false);
    lesson.host.querySelector<HTMLButtonElement>('.run')!.focus();
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 1. It ran 0 times.');
    expect(lesson.text('[stage] .count')).toEqual(['Runs of send: 0']);
    expect(lesson.text('[stage] .error')).toEqual(['Enter your name.']);
    expect(lesson.box()?.getAttribute('aria-invalid')).toBe('true');
    // The demo's press does not take the keyboard away from the lesson.
    expect(document.activeElement).toBe(lesson.host.querySelector('.run'));
    expect(lesson.done()).toBe(true);
  });

  it('puts the cursor in the box for the visitor, and sends a name', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();
    expect(lesson.verdict()).toBe('Right: 0.');
    const send = lesson.host.querySelector<HTMLButtonElement>('[stage] button')!;

    send.focus();
    send.click();
    await lesson.fixture.whenStable();
    expect(document.activeElement).toBe(lesson.box());

    await lesson.type('Ada');
    send.click();
    await lesson.fixture.whenStable();
    expect(lesson.text('[stage] .count')).toEqual(['Runs of send: 1']);
    expect(lesson.text('[stage] [role="status"]')).toEqual(['Welcome, Ada.']);
    expect(lesson.text('[stage] .error')).toEqual([]);
    expect(lesson.verdict()).toBe('Right: 0.');
  });

  it('shows the code that the stage runs', async () => {
    const lesson = await render();
    expect(lesson.code('[setup]')).toEqual([code('join.ts')]);
  });

  it('marks every field as touched, stops the reload and turns off the bubbles', async () => {
    const { component, element, submit } = await twoFields();

    const event = submit();

    expect(event.defaultPrevented).toBe(true);
    expect(element.hasAttribute('novalidate')).toBe(true);
    expect([component.signup.name().touched(), component.signup.city().touched()]).toEqual([
      true,
      true,
    ]);
  });

  it('says it is submitting while the action has not finished', async () => {
    const { component, submit } = await twoFields();
    component.signup.name().value.set('Ada');

    submit();

    expect(component.signup().submitting()).toBe(true);
    component.arrive();
    await vi.waitFor(() => expect(component.signup().submitting()).toBe(false));
  });
});
