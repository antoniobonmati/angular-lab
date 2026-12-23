import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { ListsOfFields } from './lists-of-fields';

const slug = 'lists-of-fields';

async function render() {
  const fixture = TestBed.createComponent(ListsOfFields);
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
    boxes: () =>
      [...host.querySelectorAll<HTMLInputElement>('.demo input')].map((box) => box.value),
    errors: () => host.querySelectorAll('.demo .error').length,
    remove: (position: number) => click(`.demo li:nth-child(${position}) button`),
    add: () => click('.demo .add'),
  };
}

describe('Lists of fields', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('moves the error with its guest when the guests are objects', async () => {
    const lesson = await render();
    expect(lesson.boxes()).toEqual(['Ada', '', 'Linus']);
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.boxes()).toEqual(['', 'Linus']);
    expect(lesson.errors()).toBe(1);
    const box = lesson.host.querySelector('.demo input')!;
    expect(box.getAttribute('aria-invalid')).toBe('true');
    expect(lesson.host.querySelector(`#${box.getAttribute('aria-describedby')}`)).not.toBeNull();
  });

  it('loses the error when the guests are plain strings', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It is 0.');
    expect(lesson.boxes()).toEqual(['', 'Linus']);
    expect(lesson.errors()).toBe(0);
  });

  it('moves focus to the next box when the focused Remove button goes', async () => {
    const lesson = await render();
    document.body.append(lesson.host);
    await lesson.predict(1);
    await lesson.run();
    const button = lesson.host.querySelector<HTMLButtonElement>('.demo li button')!;
    button.focus();

    await lesson.remove(1);
    expect(document.activeElement).toBe(lesson.host.querySelector('.demo input'));

    lesson.host.querySelector<HTMLButtonElement>('.demo li button')!.focus();
    await lesson.remove(1);
    expect(document.activeElement).toBe(lesson.host.querySelector('.demo .add'));
    lesson.host.remove();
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
