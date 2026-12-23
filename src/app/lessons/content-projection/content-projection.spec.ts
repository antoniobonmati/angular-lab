import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { ContentProjection } from './content-projection';

const slug = 'content-projection';

async function render() {
  const fixture = TestBed.createComponent(ContentProjection);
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
    toggle: () => click('.switch input'),
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    reports: () => [...host.querySelectorAll('.demo app-report')].map((report) => clean(report)),
  };
}

describe('Let the parent fill the gaps', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(0);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('creates all three reports while every panel is closed', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.reports()).toEqual([]);
  });

  it('shows the report that was already there, and keeps it when closed again', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.click('.demo app-panel button');
    expect(lesson.reports()).toEqual(['Report number 1']);

    await lesson.click('.demo app-panel button');
    expect(lesson.reports()).toEqual([]);
    await lesson.click('.demo app-panel button');
    expect(lesson.reports()).toEqual(['Report number 1']);
  });

  it('creates none while the panels are closed when each report is in a template', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();
    expect(lesson.verdict()).toContain('You said 3. Angular created 0.');

    await lesson.click('.demo app-panel button');
    expect(lesson.reports()).toEqual(['Report number 1']);
    await lesson.click('.demo app-panel button');
    await lesson.click('.demo app-panel button');
    expect(lesson.reports()).toEqual(['Report number 2']);
  });

  it('counts from zero on a second run', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
  });

  it('draws new panels even when Run comes before the page caught up', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    // No waiting: the switch twice, the prediction and Run arrive before Angular renders.
    const click = (selector: string) => lesson.host.querySelector<HTMLElement>(selector)!.click();
    click('.switch input');
    click('.switch input');
    click('input[name="prediction"][value="3"]');
    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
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
