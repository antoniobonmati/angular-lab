import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { BehaviorWithoutInheritance } from './behavior-without-inheritance';

const slug = 'behavior-without-inheritance';

async function render() {
  const fixture = TestBed.createComponent(BehaviorWithoutInheritance);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    host,
    click,
    run: () => click('.run'),
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    presses: () => clean(host.querySelector('.demo output')),
    lit: () => host.querySelector('.demo app-save-button')?.classList.contains('lit'),
  };
}

describe('Add behavior without inheritance', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('creates one Tracked for a button that is asked for it three times', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
  });

  it('shares that object: one behavior counts the press and the other lights up', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    expect(lesson.verdict()).toContain('You said 3. It gets 1.');
    expect([lesson.presses(), lesson.lit()]).toEqual(['0', false]);

    await lesson.click('.demo button');

    expect([lesson.presses(), lesson.lit()]).toEqual(['1', true]);
  });

  it('counts again from a new button on a second run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    await lesson.click('.demo button');

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.presses()).toBe('0');
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
