import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { ShowImagesWithoutSlowingThePage } from './show-images-without-slowing-the-page';

const slug = 'show-images-without-slowing-the-page';

async function render() {
  const fixture = TestBed.createComponent(ShowImagesWithoutSlowingThePage);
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
    run: () => click('.run'),
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    rows: () => [...host.querySelectorAll('[data-image]')].map((row) => clean(row)),
    images: () => [...host.querySelectorAll<HTMLImageElement>('.demo img')],
  };
}

const lazy = 'loading="lazy" fetchpriority="auto"';

describe('Show images without slowing the page', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before the images are on the page', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.images()).toEqual([]);

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('makes all four images lazy, the large banner too', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It was 4.');
    expect(lesson.rows()).toEqual([
      `banner.png 600 × 200 ${lazy}`,
      `cover-1.png 120 × 160 ${lazy}`,
      `cover-2.png 120 × 160 ${lazy}`,
      `cover-3.png 120 × 160 ${lazy}`,
    ]);
    // The table is what Angular really wrote on the elements.
    expect(lesson.images().map((image) => image.getAttribute('loading'))).toEqual([
      'lazy',
      'lazy',
      'lazy',
      'lazy',
    ]);
  });

  it('loads the banner at once and first when it has priority', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.rows()[0]).toBe('banner.png 600 × 200 loading="eager" fetchpriority="high"');
    expect(lesson.images()[0].getAttribute('fetchpriority')).toBe('high');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(4);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.images()).toEqual([]);
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(4);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
