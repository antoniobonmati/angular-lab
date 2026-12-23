import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { RulesAcrossFields } from './rules-across-fields';

const slug = 'rules-across-fields';

async function render() {
  const fixture = TestBed.createComponent(RulesAcrossFields);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const run = () => click('.run');
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  return {
    host,
    click,
    run,
    verdict,
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    errors: () => [...host.querySelectorAll('.demo .error')].map((error) => clean(error)),
    box: (name: string) => host.querySelector<HTMLInputElement>(`.demo [data-box="${name}"]`)!,
  };
}

describe('Rules that depend on another field', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('finds the mismatch on the repeat box and skips the disabled address', async () => {
    const lesson = await render();
    expect(lesson.errors()).toEqual([]);
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.errors()).toEqual(['The two emails differ.']);
    expect(lesson.box('address').disabled).toBe(true);
  });

  it('validates the address once it is sent by post', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It is 2.');
    expect(lesson.errors()).toEqual(['The two emails differ.', 'Write the address to send it to.']);
    expect(lesson.box('address').disabled).toBe(false);
  });

  it('links each message to its box', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    const repeat = lesson.box('repeat');
    expect(repeat.getAttribute('aria-invalid')).toBe('true');
    const message = lesson.host.querySelector(`#${repeat.getAttribute('aria-describedby')}`);
    expect(message?.textContent).toContain('The two emails differ.');
    expect(lesson.box('email').getAttribute('aria-invalid')).toBe('false');
    expect(lesson.box('email').labels?.[0]?.textContent).toContain('Email');
  });
  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
