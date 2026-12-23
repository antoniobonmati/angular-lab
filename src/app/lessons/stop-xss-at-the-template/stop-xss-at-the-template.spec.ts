import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { REVIEW } from './reviews';
import { StopXssAtTheTemplate } from './stop-xss-at-the-template';

const slug = 'stop-xss-at-the-template';

async function render() {
  const fixture = TestBed.createComponent(StopXssAtTheTemplate);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const way = (name: string) => host.querySelector<HTMLElement>(`.demo [data-way="${name}"] .box`)!;
  return {
    host,
    click,
    way,
    run: () => click('.run'),
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    rows: () => [...host.querySelectorAll('.rows li')].map((row) => clean(row)),
  };
}

describe('Stop XSS at the template', () => {
  // In development mode Angular warns about what it strips.
  beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => void 0));
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('lets the handler through only where Angular was bypassed or not used', async () => {
    const lesson = await render();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.rows()).toEqual([
      '{{ review }} shown as text',
      '[innerHTML] cleaned',
      '[innerHTML], trusted ran',
      'nativeElement.innerHTML ran',
    ]);
    expect(lesson.way('text').textContent).toBe(REVIEW);
    expect(lesson.way('text').querySelector('*')).toBeNull();
    expect(lesson.way('html').querySelector('b')?.textContent).toBe('Great tea!');
    expect(lesson.way('html').querySelector('[onerror]')).toBeNull();
    expect(lesson.way('trusted').querySelector('[onerror]')).not.toBeNull();
    expect(lesson.way('direct').querySelector('[onerror]')).not.toBeNull();
  });

  it('runs again from the start on a second run', async () => {
    const lesson = await render();
    await lesson.predict(4);
    await lesson.run();
    expect(lesson.verdict()).toContain('You said 4. It runs in 2.');

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 4. It runs in 2.');
  });

  it('offers no field for a text of your own', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();

    expect(
      lesson.host.querySelectorAll('textarea, input:not([name="prediction"]), [contenteditable]'),
    ).toHaveLength(0);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(2);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
