import { TestBed } from '@angular/core/testing';
import { DemoBooks } from '../../demo-api/demo-api';
import { Progress } from '../../progress';
import { ShowItBeforeTheServerAnswers } from './show-it-before-the-server-answers';

const slug = 'show-it-before-the-server-answers';

async function render() {
  const fixture = TestBed.createComponent(ShowItBeforeTheServerAnswers);
  fixture.componentRef.setInput('slug', slug);
  const settle = async (ms = 0) => {
    await vi.advanceTimersByTimeAsync(ms);
    fixture.detectChanges();
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
  };
  await settle(10);
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await settle();
  };
  return {
    host,
    click,
    settle,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input.optimistic'),
    fail: () => click('[setup] input.failing'),
    run: async () => {
      await click('.run');
      // The list loads first, then the change takes a second.
      await settle(1100);
    },
    marked: () =>
      [...host.querySelectorAll('.demo li')]
        .filter((li) => li.querySelector('[aria-pressed="true"]'))
        .map((li) => li.querySelector('span')?.textContent?.trim()),
    press: (title: string) => click(`.demo [aria-label="Read: ${title}"]`),
    alert: () => host.querySelector('.demo [role="alert"]')?.textContent?.trim(),
    saving: () => host.querySelector('.demo [role="status"]')?.textContent?.trim(),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

const TWO = ['Frankenstein', 'The Time Machine'];
const THREE = ['Frankenstein', 'Dracula', 'The Time Machine'];

describe('Show it before the server answers', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows two books as read and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.marked()).toEqual(TWO);
    expect([lesson.runDisabled(), lesson.verdict()]).toEqual([true, '']);
  });

  it.each([
    { optimistic: false, fails: false, now: 2, after: THREE, alert: '' },
    { optimistic: true, fails: false, now: 3, after: THREE, alert: '' },
    { optimistic: false, fails: true, now: 2, after: TWO, alert: '“Dracula” was not saved.' },
    { optimistic: true, fails: true, now: 3, after: TWO, alert: '“Dracula” was not saved.' },
  ])(
    'optimistic $optimistic, server fails $fails: $now right after the press',
    async ({ optimistic, fails, now, after, alert }) => {
      const lesson = await render();
      if (optimistic) await lesson.toggle();
      if (fails) await lesson.fail();
      await lesson.predict(3);

      await lesson.run();

      expect(lesson.verdict()).toContain(now === 3 ? 'Right: 3.' : 'You said 3. It is 2.');
      expect(lesson.verdict()).toContain(`Once the server had answered: ${after.length}.`);
      expect([lesson.marked(), lesson.alert(), lesson.saving()]).toEqual([after, alert, '']);
    },
  );

  it('ignores a second press on a book that is still saving', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);
    await lesson.run();

    await lesson.press('Emma');
    expect(lesson.saving()).toBe('Saving…');
    await lesson.press('Emma');
    await lesson.settle(1000);

    expect(lesson.marked()).toContain('Emma');
    expect(lesson.saving()).toBe('');
  });

  it('asks for a new prediction, with a fresh list, when a switch changes', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();

    await lesson.fail();
    await lesson.settle(10);

    expect([lesson.verdict(), lesson.checked(), lesson.marked()]).toEqual(['', 0, TWO]);
  });

  it('changes books on a server of its own', async () => {
    const lesson = await render();
    await lesson.predict(2);

    await lesson.run();

    const { body } = TestBed.inject(DemoBooks).answer(
      'GET',
      new URL('http://demo/api/books'),
      null,
    );
    expect((body as { read: boolean }[]).filter((book) => book.read)).toHaveLength(2);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(2);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
