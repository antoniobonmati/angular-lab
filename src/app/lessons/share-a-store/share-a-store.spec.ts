import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { ShareAStore } from './share-a-store';

async function render() {
  const fixture = TestBed.createComponent(ShareAStore);
  fixture.componentRef.setInput('slug', 'share-a-store');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  return {
    provideOnChildren: () => click('input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''));
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    verdict,
    page: () => clean(host.querySelector('[data-page]')),
    go: async (url: string, page: string) => {
      await click(`[data-demo] a[href$="#${url}"]`);
      await vi.waitFor(() => expect(clean(host.querySelector('[data-page]'))).toContain(page));
    },
    add: () => click('[data-demo] button'),
    demos: () => host.querySelectorAll('[data-demo] nav').length,
    marked: () => host.querySelector('.code mark')?.textContent,
  };
}

describe('Share a store across child routes', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it starts the demo', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.demos()).toBe(0);

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('provided on the parent route, both pages share one store', async () => {
    const lesson = await render();
    const address = location.href;
    await lesson.predict(4);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 4. Angular created 1.');
    expect(lesson.page()).toContain('CartStore #1');
    expect(lesson.page()).toContain('1 in this cart');

    await lesson.go('/shop/books', 'Books page');
    await lesson.add();
    await lesson.go('/shop/cart', 'Cart page');
    expect(lesson.page()).toContain('2 in this cart');
    expect(location.href).toBe(address);
  });

  it('provided on each child route, the cart page has its own empty store', async () => {
    const lesson = await render();
    await lesson.provideOnChildren();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.page()).toContain('CartStore #2');
    expect(lesson.page()).toContain('0 in this cart');

    await lesson.go('/shop/books', 'Books page');
    expect(lesson.page()).toContain('CartStore #1');
    expect(lesson.page()).toContain('1 in the cart');
  });

  it('keeps one demo when it is run again, and removes it when the routes change', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    await lesson.run();
    await vi.waitFor(() => expect(lesson.demos()).toBe(1));

    expect(lesson.marked()).toBe('providers: [CartStore],');
    await lesson.provideOnChildren();

    expect(lesson.demos()).toBe(0);
    expect(lesson.verdict()).toBe('');
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after a run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone('share-a-store')).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone('share-a-store')).toBe(true);
  });
});
