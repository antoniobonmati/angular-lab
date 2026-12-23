import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { LoadWhenSeen } from './load-when-seen';
import { fakeViewport } from './viewport';

const slug = 'load-when-seen';

// Stands in for the layout: a one-line placeholder is in the box with the others, a full-size one
// leaves room for the first only. The browser spec checks the real layout.
const inBox = (element: Element) =>
  !element.classList.contains('tall') || element === element.parentElement!.firstElementChild;

async function render() {
  const fixture = TestBed.createComponent(LoadWhenSeen);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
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
    created: () => clean(host.querySelector('.created')),
    reports: () => host.querySelectorAll('.demo .report').length,
    settle: () => fixture.whenStable(),
  };
}

describe('Load it when it is seen', () => {
  let viewport: ReturnType<typeof fakeViewport>;

  beforeEach(() => {
    viewport = fakeViewport(inBox);
    vi.stubGlobal('IntersectionObserver', viewport.Observer);
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    localStorage.clear();
  });

  it('asks for a prediction before there is anything to load', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.host.querySelector('app-reports')).toBeNull();

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('loads all three reports when their placeholders are one line each', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It was 3.');
    expect(lesson.reports()).toBe(3);
    expect(lesson.created()).toBe('Reports created: 3 of 3 (Sales, Stock, Team)');
  });

  it('loads one with full-size placeholders, and the others when they come into view', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.created()).toBe('Reports created: 1 of 3 (Sales)');

    viewport.scrollToAll();
    await lesson.settle();

    await vi.waitFor(() =>
      expect(lesson.created()).toBe('Reports created: 3 of 3 (Sales, Stock, Team)'),
    );
  });

  it('starts over on a second run', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.created()).toBe('Reports created: 3 of 3 (Sales, Stock, Team)');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.host.querySelector('app-reports')).toBeNull();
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
