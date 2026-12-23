import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { ReachIntoYourTemplate } from './reach-into-your-template';

const slug = 'reach-into-your-template';

async function render() {
  const fixture = TestBed.createComponent(ReachIntoYourTemplate);
  fixture.componentRef.setInput('slug', slug);
  document.body.append(fixture.nativeElement);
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
    buttons: () => [...host.querySelectorAll('app-toolbar button[data-found]')].map(clean),
    count: () => clean(host.querySelector('.count')),
  };
}

describe('Reach into your own template', () => {
  afterEach(() => {
    localStorage.clear();
    document.body.replaceChildren();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('finds only the two buttons its own template shows now', async () => {
    const lesson = await render();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.buttons()).toEqual(['Bold', 'Italic']);
    expect(lesson.host.querySelectorAll('app-toolbar .tool')).toHaveLength(4);
    expect(lesson.count()).toBe('2');
  });

  it('finds the button of an @if as soon as it is drawn, and can focus the last one', async () => {
    const lesson = await render();
    await lesson.predict(4);
    await lesson.run();
    expect(lesson.verdict()).toContain('You said 4. It finds 2.');

    await lesson.click('app-toolbar .show-code');

    expect(lesson.count()).toBe('3');
    expect(lesson.buttons()).toEqual(['Bold', 'Italic', 'Code']);
    await lesson.click('app-toolbar .focus-last');
    expect(document.activeElement?.textContent?.trim()).toBe('Code');
  });

  it('starts without the Code button again on a second run', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();
    await lesson.click('app-toolbar .show-code');

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.count()).toBe('2');
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(2);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
