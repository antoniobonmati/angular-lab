import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { close, fakeModalDialogs } from './fake-dialog';
import { OpenADialogFromCode } from './open-a-dialog-from-code';

const slug = 'open-a-dialog-from-code';

async function render() {
  const fixture = TestBed.createComponent(OpenADialogFromCode);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  // The dialog is not inside the lesson: it is added to the body.
  const dialog = () => document.body.querySelector<HTMLDialogElement>('app-note-dialog dialog');
  return {
    fixture,
    host,
    click,
    dialog,
    run: () => click('.run'),
    toggle: () => click('.switch input'),
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    lines: () => [...dialog()!.querySelectorAll('[data-line]')].map((line) => clean(line)),
    alive: () => clean(host.querySelector('.alive')),
    close: async () => {
      close(dialog()!);
      await fixture.whenStable();
    },
  };
}

describe('Open a dialog from code', () => {
  let restore: () => void;
  beforeEach(() => (restore = fakeModalDialogs()));
  afterEach(() => {
    restore();
    localStorage.clear();
    document.body.replaceChildren();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('shows only the written line while the app does not know the component', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.dialog()?.open).toBe(true);
    expect(lesson.lines()).toEqual(['A line written in the template.', '', '']);
    expect(lesson.alive()).toBe('1');
  });

  it('shows all three lines once the view is attached', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It shows 3.');
    expect(lesson.lines()).toEqual([
      'A line written in the template.',
      'Your parcel',
      'It arrives on Friday.',
    ]);
  });

  it('destroys the dialog when it closes, and can open another', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    await lesson.close();
    expect(document.querySelector('app-note-dialog')).toBeNull();
    expect(lesson.alive()).toBe('0');

    await lesson.click('.again');
    expect(document.querySelectorAll('app-note-dialog')).toHaveLength(1);
    expect(lesson.alive()).toBe('1');
    await lesson.close();
    expect(document.querySelector('app-note-dialog')).toBeNull();
  });

  it('takes an open dialog with it when the lesson is left', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    lesson.fixture.destroy();

    expect(document.querySelector('app-note-dialog')).toBeNull();
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    await lesson.close();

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
