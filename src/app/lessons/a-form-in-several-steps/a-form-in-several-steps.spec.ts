import { Component, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { AFormInSeveralSteps } from './a-form-in-several-steps';

const slug = 'a-form-in-several-steps';

async function render() {
  const fixture = TestBed.createComponent(AFormInSeveralSteps);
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
    step: () => host.querySelector('.demo h2')?.textContent?.trim(),
    next: () => click('.demo button[type="submit"]'),
    back: () => click('.demo .back'),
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

describe('A form in several steps', () => {
  afterEach(() => localStorage.clear());

  it('opens on step 1 and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.step()).toBe('Step 1 of 2: your name');
    expect(lesson.field('step-name').value).toBe('');
    expect(lesson.host.querySelector('.demo')?.hasAttribute('inert')).toBe(true);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
  });

  it('loses the name when each step keeps its own form', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It is 0.');
    expect([lesson.step(), lesson.field('step-name').value]).toEqual([
      'Step 1 of 2: your name',
      '',
    ]);
    expect(lesson.host.querySelector('.demo')?.hasAttribute('inert')).toBe(false);
  });

  it('keeps the name when the parent owns one form', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.field('step-name').value).toBe('Ada');
  });

  it('stays on a step with a wrong field, and moves focus with the step', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);
    await lesson.run();
    await lesson.type('step-name', '');

    await lesson.next();

    expect(lesson.step()).toBe('Step 1 of 2: your name');
    expect(lesson.errors()).toEqual(['Enter your name.']);
    expect(document.activeElement).toBe(lesson.field('step-name'));
    expect(lesson.field('step-name').getAttribute('aria-describedby')).toBe('step-name-error');

    await lesson.type('step-name', 'Ada');
    await lesson.next();

    expect(lesson.step()).toBe('Step 2 of 2: your city');
    // Nothing is wrong yet on the step just opened.
    expect(lesson.errors()).toEqual([]);
    expect(document.activeElement).toBe(lesson.host.querySelector('.demo h2'));

    await lesson.next();
    expect(lesson.errors()).toEqual(['Enter your city.']);
    await lesson.type('step-city', 'London');
    await lesson.next();
    expect(lesson.host.querySelector('.demo [role="status"]')?.textContent).toContain(
      'Account for Ada, in London.',
    );

    await lesson.back();
    expect(document.activeElement).toBe(lesson.host.querySelector('.demo h2'));
    expect(lesson.field('step-name').value).toBe('Ada');
  });

  it('asks for a new prediction, with a fresh form, when the switch changes', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.field('step-name').value).toBe('');
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(3);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about steps.
describe('A form in several steps: the claims', () => {
  it('destroys what @if hides, with the state it held', async () => {
    let made = 0;
    @Component({ selector: 'app-step', template: '' })
    class Step {
      readonly number = ++made;
    }
    @Component({ imports: [Step], template: '@if (open()) {<app-step />}' })
    class Shell {
      readonly open = signal(true);
    }
    const fixture = TestBed.createComponent(Shell);
    await fixture.whenStable();

    for (const open of [false, true]) {
      fixture.componentInstance.open.set(open);
      await fixture.whenStable();
    }

    expect(made).toBe(2);
  });

  it('checks and touches one part, and still checks the whole form, shown or not', () => {
    const fields = TestBed.runInInjectionContext(() =>
      form(signal({ account: { name: 'Ada' }, address: { city: '' } }), (path) => {
        required(path.account.name);
        required(path.address.city);
      }),
    );

    fields.account().markAsTouched();

    expect([fields.account.name().touched(), fields.address.city().touched()]).toEqual([
      true,
      false,
    ]);
    expect([fields.account().invalid(), fields().invalid()]).toEqual([false, true]);
  });
});
