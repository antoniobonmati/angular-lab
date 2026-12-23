import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { SameComponentNewParameter } from './same-component-new-parameter';

async function render() {
  const fixture = TestBed.createComponent(SameComponentNewParameter);
  fixture.componentRef.setInput('slug', 'same-component-new-parameter');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  const read = (name: string) => clean(host.querySelector(`[data-read="${name}"]`));
  return {
    neverReuse: () => click('input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''));
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    verdict,
    reads: () => [read('input'), read('paramMap'), read('snapshot')],
    note: () => host.querySelector<HTMLInputElement>('[data-demo] input'),
    go: async (book: number) => {
      await click(`[data-demo] a[href$="#/books/${book}"]`);
      await vi.waitFor(() => expect(read('input')).toBe(String(book)));
    },
  };
}

describe('Same component, new parameter', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it starts the demo', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.note()).toBeNull();

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('keeps one page for three books, and the copied snapshot stays behind', async () => {
    const lesson = await render();
    const address = location.href;
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. Angular created 1.');
    expect(lesson.reads()).toEqual(['3', '3', '1']);

    lesson.note()!.value = 'loved it';
    await lesson.go(2);
    expect(lesson.note()!.value).toBe('loved it');
    expect(lesson.reads()).toEqual(['2', '2', '1']);
    expect(location.href).toBe(address);
  });

  it('creates a page for each book when the router may not reuse it', async () => {
    const lesson = await render();
    await lesson.neverReuse();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.reads()).toEqual(['3', '3', '3']);
  });

  it('asks for a new prediction when the strategy changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    await lesson.neverReuse();

    expect(lesson.verdict()).toBe('');
    expect(lesson.note()).toBeNull();
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after a run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone('same-component-new-parameter')).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone('same-component-new-parameter')).toBe(true);
  });
});
