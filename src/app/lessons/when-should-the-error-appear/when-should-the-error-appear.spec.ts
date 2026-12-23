import { signal } from '@angular/core';
import { email, form, minLength, required, submit } from '@angular/forms/signals';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhenShouldTheErrorAppear } from './when-should-the-error-appear';

const slug = 'when-should-the-error-appear';

async function render() {
  const fixture = TestBed.createComponent(WhenShouldTheErrorAppear);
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

const ALL = ['Use at least 2 letters.', 'Enter your email.', 'Choose a password.'];

describe('When should the error appear?', () => {
  afterEach(() => localStorage.clear());

  it('lists what it will do and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.host.querySelectorAll('.plan li')).toHaveLength(2);
    expect(lesson.host.querySelector('.demo input')).toBeNull();
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('shows 3 errors after one letter when an invalid field is enough', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It is 3.');
    expect(lesson.errors()).toEqual(ALL);
    expect(lesson.field('signup-name').value).toBe('a');
  });

  it('shows no error until a field is left, with the message linked to the field', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 0.');
    expect(lesson.errors()).toEqual([]);
    const name = lesson.field('signup-name');
    expect([name.getAttribute('aria-invalid'), name.getAttribute('aria-describedby')]).toEqual([
      'false',
      null,
    ]);

    await lesson.leave('signup-name');

    expect(lesson.errors()).toEqual(['Use at least 2 letters.']);
    expect(name.getAttribute('aria-invalid')).toBe('true');
    const message = name.getAttribute('aria-describedby');
    expect(lesson.host.querySelector(`#${message}`)?.textContent?.trim()).toBe(
      'Use at least 2 letters.',
    );
    expect(lesson.host.querySelector('label[for="signup-name"]')?.textContent).toContain('Name');
  });

  it('shows every error and focuses the first wrong field on Create account', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(0);
    await lesson.run();
    await lesson.type('signup-name', 'Ada');
    // The browser's own validation bubbles are off.
    expect(lesson.host.querySelector<HTMLFormElement>('.demo form')?.noValidate).toBe(true);

    await lesson.click('.demo button[type="submit"]');

    expect(lesson.errors()).toEqual(['Enter your email.', 'Choose a password.']);
    expect(document.activeElement).toBe(lesson.field('signup-email'));

    await lesson.type('signup-email', 'ada@example.com');
    await lesson.type('signup-password', 'engine-1843');
    await lesson.click('.demo button[type="submit"]');

    expect(lesson.errors()).toEqual([]);
    expect(lesson.host.querySelector('.demo [role="status"]')?.textContent).toContain(
      'Account created',
    );
  });

  it('asks for a new prediction, with a fresh form, when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.host.querySelector('.demo input')).toBeNull();
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about Signal Forms.
describe('When should the error appear?: the claims', () => {
  const make = () =>
    TestBed.runInInjectionContext(() => {
      const model = signal({ name: '', mail: '' });
      const fields = form(model, (path) => {
        minLength(path.name, 2);
        email(path.mail);
        required(path.mail);
      });
      return { model, fields };
    });

  it('writes into the model, and typing marks a field dirty but not touched', () => {
    const { model, fields } = make();

    fields.name().controlValue.set('a');

    expect(model().name).toBe('a');
    expect([fields.name().dirty(), fields.name().touched()]).toEqual([true, false]);
  });

  it('lets only required() complain about an empty field', () => {
    const { fields } = make();

    expect(fields.name().errors()).toEqual([]);
    expect(
      fields
        .mail()
        .errors()
        .map((error) => error.kind),
    ).toEqual(['required']);
  });

  it('marks every field touched on submit(), and does not run the action', async () => {
    const { fields } = make();
    let sent = false;

    const ok = await submit(fields, async () => void (sent = true));

    expect([ok, sent]).toEqual([false, false]);
    expect([fields.name().touched(), fields.mail().touched()]).toEqual([true, true]);
  });
});
