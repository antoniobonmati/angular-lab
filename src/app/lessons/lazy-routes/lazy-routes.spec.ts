import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { LazyRoutes } from './lazy-routes';

async function render() {
  const fixture = TestBed.createComponent(LazyRoutes);
  fixture.componentRef.setInput('slug', 'lazy-routes');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  return {
    preload: () => click('input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''));
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    verdict,
    loads: () => [...host.querySelectorAll('[data-loads] li')].map((line) => clean(line)),
    page: () => clean(host.querySelector('[data-page]')),
    go: async (url: string, page: string) => {
      await click(`[data-demo] a[href$="#${url}"]`);
      await vi.waitFor(() => expect(clean(host.querySelector('[data-page]'))).toContain(page));
    },
    demo: () => host.querySelector('[data-demo] nav'),
  };
}

describe('Load a route only when needed', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it starts the demo', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.demo()).toBeNull();

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('runs a loader once, and the other one only when its page is opened', async () => {
    const lesson = await render();
    const address = location.href;
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 2. A loader ran 1 time.');
    expect(lesson.loads()).toEqual(['Reports']);
    expect(lesson.page()).toContain('Reports');

    await lesson.go('/settings', 'Settings');
    expect(lesson.loads()).toEqual(['Reports', 'Settings']);
    expect(location.href).toBe(address);
  });

  it('with preloading, runs the loader of a page nobody opened', async () => {
    const lesson = await render();
    await lesson.preload();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.loads().sort()).toEqual(['Reports', 'Settings']);
  });

  it('asks for a new prediction when preloading changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    await lesson.preload();

    expect(lesson.verdict()).toBe('');
    expect(lesson.demo()).toBeNull();
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after a run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone('lazy-routes')).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone('lazy-routes')).toBe(true);
  });
});
