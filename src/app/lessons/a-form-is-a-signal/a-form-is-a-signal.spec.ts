import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { AFormIsASignal } from './a-form-is-a-signal';

const slug = 'a-form-is-a-signal';

async function render() {
  const fixture = TestBed.createComponent(AFormIsASignal);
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
    lines: () => [...host.querySelectorAll('.demo dd')].map((line) => clean(line)),
    box: () => host.querySelector<HTMLInputElement>('.demo input')!,
    leave: async () => {
      host.querySelector('.demo input')!.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    },
  };
}

describe('A form is a signal', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('shows the typed name in the model, the value and the control value', async () => {
    const lesson = await render();
    expect(lesson.lines()).toEqual(['Ada', 'Ada', 'Ada']);
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.box().value).toBe('Grace');
    expect(lesson.lines()).toEqual(['Grace', 'Grace', 'Grace']);
  });

  it('holds the name back from the model until the box is left, with debounce blur', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It is 1.');
    expect(lesson.lines()).toEqual(['Ada', 'Ada', 'Grace']);
    await lesson.leave();
    expect(lesson.lines()).toEqual(['Grace', 'Grace', 'Grace']);
  });
  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(3);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
