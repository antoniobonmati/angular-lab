import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { YourOwnControl } from './your-own-control';

const slug = 'your-own-control';

async function render() {
  const fixture = TestBed.createComponent(YourOwnControl);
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
    lit: () => host.querySelectorAll('.demo label.lit').length,
    state: () => clean(host.querySelector('.demo .state')),
    stars: () => [...host.querySelectorAll<HTMLInputElement>('.demo input')],
  };
}

describe('Build your own control', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(4);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('lets a control that declares only value change a disabled field', async () => {
    const lesson = await render();
    expect(lesson.lit()).toBe(2);
    await lesson.predict(4);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 4.');
    expect(lesson.lit()).toBe(4);
    expect(lesson.state()).toBe('model().stars is 4. The field is disabled.');
  });

  it('keeps 2 stars when the control declares a disabled input', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(4);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 4. It is 2.');
    expect(lesson.lit()).toBe(2);
    expect(lesson.stars().every((star) => star.disabled)).toBe(true);
  });

  it('names each star for a screen reader', async () => {
    const lesson = await render();

    expect(lesson.stars().map((star) => star.getAttribute('aria-label'))).toEqual([
      'One star',
      'Two stars',
      'Three stars',
      'Four stars',
      'Five stars',
    ]);
    expect(lesson.host.querySelector('.demo legend')?.textContent).toContain('Rate the book');
  });
  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(4);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(4);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
