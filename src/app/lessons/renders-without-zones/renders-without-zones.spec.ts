import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { RendersWithoutZones } from './renders-without-zones';

const slug = 'renders-without-zones';

async function render() {
  const fixture = TestBed.createComponent(RendersWithoutZones);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const all = (selector: string) =>
    [...host.querySelectorAll(selector)].map((found) => clean(found));
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  return {
    host,
    verdict,
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''));
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    onScreen: () => all('.demo output'),
    inClass: () => all('[data-card]'),
  };
}

describe('Renders without zones', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before there are orders', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.onScreen()).toEqual([]);

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('shows the news only where Angular was told: the signal and markForCheck', async () => {
    const lesson = await render();
    await lesson.predict(4);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 4. It was 2.');
    expect(lesson.onScreen()).toEqual(['On its way', 'On its way', 'Delivered', 'Delivered']);
    // All four components did receive the news.
    expect(lesson.inClass()).toEqual([
      'A plain field: the class says Delivered, the screen says On its way',
      'NgZone.run(): the class says Delivered, the screen says On its way',
      'markForCheck(): the class says Delivered, the screen says Delivered',
      'A signal: the class says Delivered, the screen says Delivered',
    ]);
  });

  it('shows all four once a button inside each card is pressed', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(4);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 4.');
    expect(lesson.onScreen()).toEqual(['Delivered', 'Delivered', 'Delivered', 'Delivered']);
  });

  it('starts new cards on a second run', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.onScreen()).toEqual(['On its way', 'On its way', 'Delivered', 'Delivered']);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.onScreen()).toEqual([]);
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(2);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
