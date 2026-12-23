import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { AnimateBetweenPages } from './animate-between-pages';
import { fakeViewTransitions } from './fake-view-transitions';

async function render() {
  const fixture = TestBed.createComponent(AnimateBetweenPages);
  fixture.componentRef.setInput('slug', 'animate-between-pages');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  const page = () => clean(host.querySelector('[data-page]'));
  return {
    onlyNewPages: () => click('input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''));
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    verdict,
    page,
    go: async (url: string, text: string) => {
      await click(`[data-demo] a[href$="#${url}"]`);
      await vi.waitFor(() => expect(page()).toContain(text));
    },
    demo: () => host.querySelector('[data-demo] nav'),
  };
}

async function ran(onlyNewPages: boolean, guess: number) {
  const lesson = await render();
  if (onlyNewPages) await lesson.onlyNewPages();
  await lesson.predict(guess);
  await lesson.run();
  return lesson;
}

describe('Animate between pages', () => {
  let fake: ReturnType<typeof fakeViewTransitions>;

  beforeEach(() => (fake = fakeViewTransitions()));

  afterEach(() => {
    fake.remove();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('asks for a prediction before it starts the demo', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.demo()).toBeNull();

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('a new parameter and a new query are animated too; the same address is not', async () => {
    const address = location.href;

    const lesson = await ran(false, 4);

    expect(lesson.verdict()).toContain('You said 4. 3 played.');
    expect(lesson.page()).toContain('About');
    expect(fake.transitions.map((transition) => transition.skipped)).toEqual([false, false, false]);

    await lesson.go('/photos/1', 'Photo 1');
    expect(fake.transitions.length).toBe(4);
    expect(location.href).toBe(address);
  });

  it('skips the ones that stay on the same page', async () => {
    const lesson = await ran(true, 1);

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(fake.transitions.map((transition) => transition.skipped)).toEqual([true, true, false]);
  });

  it('works, and says so, where the browser has no View Transitions', async () => {
    fake.remove();

    const lesson = await ran(false, 3);

    expect(lesson.verdict()).toContain('Your browser has no View Transitions, so none played.');
    expect(lesson.page()).toContain('About');
  });

  it('says so when the visitor prefers reduced motion', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));

    const lesson = await ran(false, 3);

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.verdict()).toContain('You prefer reduced motion');
  });

  it('asks for a new prediction when the rule changes', async () => {
    const lesson = await ran(false, 3);

    await lesson.onlyNewPages();

    expect(lesson.verdict()).toBe('');
    expect(lesson.demo()).toBeNull();
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after a run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone('animate-between-pages')).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone('animate-between-pages')).toBe(true);
  });
});
