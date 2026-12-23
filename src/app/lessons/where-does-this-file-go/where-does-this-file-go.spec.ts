import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { WhereDoesThisFileGo } from './where-does-this-file-go';

const slug = 'where-does-this-file-go';

async function render() {
  const fixture = TestBed.createComponent(WhereDoesThisFileGo);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const texts = (selector: string) =>
    [...host.querySelectorAll(selector)].map((element) => element.textContent?.trim());
  return {
    host,
    texts,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: () => click('.run'),
    files: () => texts('.files code'),
    changed: () => texts('.files li.changes code'),
    folders: () => texts('.folders li'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

/** The paths a shown `find` command printed, without the command itself. */
const printed = (listing: string) =>
  listing
    .split('\n')
    .filter((line) => line.startsWith('src/app/'))
    .map((line) => line.slice('src/app/'.length));

describe('Where does this file go?', () => {
  afterEach(() => localStorage.clear());

  it('lists the project by type and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.files()).toContain('components/order-list/order-list.ts');
    expect(lesson.files()).toContain('services/order-store.ts');
    expect([lesson.runDisabled(), lesson.verdict()]).toEqual([true, '']);
    expect([lesson.changed(), lesson.folders()]).toEqual([[], []]);
  });

  it('counts three folders when the files are grouped by type', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It is 3.');
    expect(lesson.folders()).toEqual(['components/', 'models/', 'services/']);
    expect(lesson.changed()).toEqual([
      'components/order-list/order-list.html',
      'components/order-list/order-list.ts',
      'models/order.ts',
      'services/order-store.ts',
      'services/orders-api.ts',
    ]);
  });

  it('counts one folder when the same files are grouped by feature', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.folders()).toEqual(['orders/']);
    expect(lesson.changed()).toEqual([
      'orders/order-list/order-list.html',
      'orders/order-list/order-list.ts',
      'orders/order-store.ts',
      'orders/order.ts',
      'orders/orders-api.ts',
    ]);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked(), lesson.runDisabled()]).toEqual(['', 0, true]);
    expect([lesson.changed(), lesson.folders()]).toEqual([[], []]);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(3);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('shows the same files the real listings printed, in both layouts', async () => {
    const lesson = await render();
    const [byType, byFeature] = lesson.texts('.code .pair app-code-sample code');

    expect(lesson.files()).toEqual(printed(byType!));
    await lesson.toggle();
    expect(lesson.files()).toEqual(printed(byFeature!));
  });
});
