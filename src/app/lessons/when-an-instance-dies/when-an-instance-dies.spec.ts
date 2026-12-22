import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhenAnInstanceDies } from './when-an-instance-dies';

async function render() {
  const fixture = TestBed.createComponent(WhenAnInstanceDies);
  fixture.componentRef.setInput('slug', 'when-an-instance-dies');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    host,
    moveToRoute: () => click('input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    store: (name: string) => clean(host.querySelector(`[data-store="${name}"]`)),
    log: () => [...host.querySelectorAll('.log li')].map((line) => clean(line)),
    code: () => [...host.querySelectorAll('.code code')].map((code) => code.textContent).join('\n'),
    marked: () => host.querySelector('.code mark')?.textContent,
  };
}

async function ran(onRoute: boolean, guess: number) {
  const lesson = await render();
  if (onRoute) await lesson.moveToRoute();
  await lesson.predict(guess);
  await lesson.run();
  return lesson;
}

describe('When does an instance die?', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.log()).toEqual([]);
    expect(lesson.store('ClockStore')).toContain('useFactory');

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('in the component, the store made by a factory gets no ngOnDestroy', async () => {
    const lesson = await ran(false, 3);

    expect(lesson.verdict()).toContain('You said 3. Angular called 2.');
    expect(lesson.store('DraftStore')).toContain('ngOnDestroy ran');
    expect(lesson.store('HistoryStore')).toContain('ngOnDestroy ran');
    expect(lesson.store('ClockStore')).toContain('ngOnDestroy never called');
    expect(lesson.store('ClockStore')).toContain('DestroyRef callback ran');
    expect(lesson.log()).toEqual([
      'DraftStore: ngOnDestroy',
      'HistoryStore: ngOnDestroy',
      'DraftStore: DestroyRef callback',
      'HistoryStore: DestroyRef callback',
      'ClockStore: DestroyRef callback',
    ]);
  });

  it('in the route injector, all three get ngOnDestroy', async () => {
    const lesson = await ran(true, 3);

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.store('ClockStore')).toContain('ngOnDestroy ran');
    expect(lesson.log()).toEqual([
      'DraftStore: ngOnDestroy',
      'HistoryStore: ngOnDestroy',
      'ClockStore: ngOnDestroy',
      'DraftStore: DestroyRef callback',
      'HistoryStore: DestroyRef callback',
      'ClockStore: DestroyRef callback',
    ]);
  });

  it('gives the same answer on a second run', async () => {
    const lesson = await ran(false, 2);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.log().length).toBe(5);
  });

  it('shows the code for the chosen place, with the factory line marked', async () => {
    const lesson = await render();
    const factory = '{ provide: ClockStore, useFactory: () => new ClockStore() },';

    expect(lesson.code()).toContain('@Component({');
    expect(lesson.code()).not.toContain("path: 'editor'");
    expect(lesson.marked()).toBe(factory);

    await lesson.moveToRoute();

    expect(lesson.code()).toContain("path: 'editor'");
    expect(lesson.marked()).toBe(factory);
  });

  it('asks for a new prediction when the providers move', async () => {
    const lesson = await ran(false, 2);

    await lesson.moveToRoute();

    expect(lesson.verdict()).toBe('');
    expect(lesson.log()).toEqual([]);
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after a run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone('when-an-instance-dies')).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone('when-an-instance-dies')).toBe(true);
  });
});
