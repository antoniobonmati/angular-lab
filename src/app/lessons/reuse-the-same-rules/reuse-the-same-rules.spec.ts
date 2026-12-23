import { signal } from '@angular/core';
import { apply, form, maxLength, schema, validate } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { ReuseTheSameRules } from './reuse-the-same-rules';

const slug = 'reuse-the-same-rules';

async function render() {
  const fixture = TestBed.createComponent(ReuseTheSameRules);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const field = (id: string) => host.querySelector<HTMLInputElement>(`.demo #${id}`)!;
  const fire = async (id: string, event: 'input' | 'blur', value?: string) => {
    if (value !== undefined) field(id).value = value;
    field(id).dispatchEvent(new Event(event));
    await fixture.whenStable();
  };
  return {
    host,
    click,
    field,
    type: (id: string, value: string) => fire(id, 'input', value),
    leave: (id: string) => fire(id, 'blur'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: () => click('.run'),
    errors: () => [...host.querySelectorAll('.demo .error')].map((e) => e.textContent?.trim()),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

const TOO_SHORT = 'Use at least 5 letters.';

describe('Reuse the same rules', () => {
  afterEach(() => localStorage.clear());

  it('shows two empty forms and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.host.querySelectorAll('.demo input')).toHaveLength(2);
    expect(lesson.host.querySelector('.demo')?.hasAttribute('inert')).toBe(true);
    expect(lesson.errors()).toEqual([]);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
  });

  it('refuses “ada” in one form only when each form has its own copy', async () => {
    const lesson = await render();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 2. It is 1.');
    expect(lesson.errors()).toEqual([TOO_SHORT]);
    expect([lesson.field('signup-username').value, lesson.field('profile-username').value]).toEqual(
      ['ada', 'ada'],
    );
    expect(lesson.host.querySelector('.demo')?.hasAttribute('inert')).toBe(false);
    expect(lesson.field('profile-username').getAttribute('aria-invalid')).toBe('false');
  });

  it('refuses it in both forms when they apply one schema', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.errors()).toEqual([TOO_SHORT, TOO_SHORT]);
    expect(lesson.field('profile-username').getAttribute('aria-describedby')).toBe(
      'profile-username-error',
    );
  });

  it('asks for a new prediction, with fresh forms, when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.field('signup-username').value).toBe('');
    expect(lesson.errors()).toEqual([]);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about schemas.
describe('Reuse the same rules: the claims', () => {
  const run = <T>(make: () => T) => TestBed.runInInjectionContext(make);

  it('takes one schema in two places, or as the whole form', () => {
    const noSpaces = schema<string>((path) => {
      validate(path, ({ value }) =>
        value().includes(' ') ? { kind: 'spaces', message: 'No spaces.' } : null,
      );
    });
    const pair = run(() =>
      form(signal({ first: 'a b', second: 'c d' }), (path) => {
        apply(path.first, noSpaces);
        apply(path.second, noSpaces);
      }),
    );
    const alone = run(() => form(signal('a b'), noSpaces));

    expect([pair.first(), pair.second(), alone()].map((field) => field.errors()[0]?.kind)).toEqual([
      'spaces',
      'spaces',
      'spaces',
    ]);
  });

  it('gives the input a maxlength attribute, so the browser stops the typing', async () => {
    const { Component } = await import('@angular/core');
    const { FormField } = await import('@angular/forms/signals');
    @Component({ imports: [FormField], template: '<input [formField]="name" />' })
    class Field {
      readonly name = form(signal(''), (path) => maxLength(path, 12));
    }
    const fixture = TestBed.createComponent(Field);
    await fixture.whenStable();

    expect(fixture.debugElement.query(By.css('input')).nativeElement.maxLength).toBe(12);
  });
});
