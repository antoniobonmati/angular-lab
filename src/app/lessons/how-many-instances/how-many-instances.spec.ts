import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { CartStore } from './cart-store';
import { HowManyInstances } from './how-many-instances';

const users = ['header', 'a', 'b'];

async function render() {
  const fixture = TestBed.createComponent(HowManyInstances);
  fixture.componentRef.setInput('slug', 'how-many-instances');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const text = (selector: string) =>
    host.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const run = () => host.querySelector<HTMLButtonElement>('.run');
  return {
    fixture,
    async provide(onRoute: boolean, onPanel: boolean) {
      const switches = [...host.querySelectorAll<HTMLInputElement>('[role="switch"]')];
      for (const [i, wanted] of [onRoute, onPanel].entries()) {
        if (switches[i]?.checked !== wanted) switches[i]?.click();
        await fixture.whenStable();
      }
    },
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    add: (user: string) => click(`[data-node="${user}"] button`),
    runDisabled: () => run()?.disabled,
    hint: () => text(`#${run()?.getAttribute('aria-describedby')}`),
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    node: (id: string) => text(`[data-node="${id}"]`),
    uses: () => users.map((id) => /uses #\d/.exec(text(`[data-node="${id}"]`))?.[0]),
    counts: () => users.map((id) => text(`[data-node="${id}"] output`)),
    verdict: () => text('.why[aria-live="polite"]'),
    marked: () => host.querySelectorAll('.code mark').length,
  };
}

async function ran(onRoute: boolean, onPanel: boolean, guess: number) {
  const lesson = await render();
  await lesson.provide(onRoute, onPanel);
  await lesson.predict(guess);
  await lesson.run();
  return lesson;
}

describe('How many instances', () => {
  const destroyed: number[] = [];

  beforeAll(() => {
    // A lifecycle hook is how Angular tells a service that its injector is gone.
    Object.assign(CartStore.prototype, {
      ngOnDestroy(this: CartStore) {
        destroyed.push(this.instance);
      },
    });
  });

  afterAll(() => delete (CartStore.prototype as { ngOnDestroy?: unknown }).ngOnDestroy);

  beforeEach(() => {
    destroyed.length = 0;
    // jsdom does not lay anything out, so it has no ResizeObserver.
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.hint()).toBe('Pick a number first.');
    expect(lesson.verdict()).toBe('');
    expect(lesson.uses()).toEqual([undefined, undefined, undefined]);
    expect(lesson.node('a')).toContain('inject(CartStore)');

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
    expect(lesson.hint()).toBe('');
  });

  it('gives one instance when only root provides the store', async () => {
    const lesson = await ran(false, false, 1);

    expect(lesson.verdict()).toContain('Right: 1.');
    expect(lesson.node('root')).toContain('CartStore #1');
    expect(lesson.node('route')).toContain('no provider here');
    expect(lesson.uses()).toEqual(['uses #1', 'uses #1', 'uses #1']);

    await lesson.add('header');
    expect(lesson.counts()).toEqual(['1', '1', '1']);
  });

  it('gives two instances when the route provides it too: the panels share one', async () => {
    const lesson = await ran(true, false, 3);

    expect(lesson.verdict()).toContain('You said 3. Angular made 2.');
    expect(lesson.node('root')).toContain('CartStore #1');
    expect(lesson.node('route')).toContain('CartStore #2');
    expect(lesson.uses()).toEqual(['uses #1', 'uses #2', 'uses #2']);

    await lesson.add('a');
    expect(lesson.counts()).toEqual(['0', '1', '1']);
    await lesson.add('header');
    await lesson.add('b');
    expect(lesson.counts()).toEqual(['1', '2', '2']);
  });

  it('gives three instances when each panel provides its own', async () => {
    const lesson = await ran(false, true, 3);

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.uses()).toEqual(['uses #1', 'uses #2', 'uses #3']);
    expect(lesson.node('a')).toContain('CartStore #2');
    expect(lesson.node('b')).toContain('CartStore #3');

    await lesson.add('a');
    expect(lesson.counts()).toEqual(['0', '1', '0']);
  });

  it('never asks the route when the panels provide their own', async () => {
    const lesson = await ran(true, true, 3);

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.node('route')).toContain('never asked for');
    expect(lesson.uses()).toEqual(['uses #1', 'uses #2', 'uses #3']);

    await lesson.add('b');
    expect(lesson.counts()).toEqual(['0', '0', '1']);
  });

  it('marks the active providers lines in the code', async () => {
    const lesson = await render();

    await lesson.provide(false, false);
    expect(lesson.marked()).toBe(0);
    await lesson.provide(true, false);
    expect(lesson.marked()).toBe(1);
    await lesson.provide(true, true);
    expect(lesson.marked()).toBe(2);
  });

  it('asks for a new prediction when a provider changes', async () => {
    const lesson = await ran(true, false, 2);

    await lesson.provide(false, false);

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.uses()).toEqual([undefined, undefined, undefined]);
    expect(destroyed.sort()).toEqual([1, 2]);
  });

  it('numbers each run from #1 and destroys the previous injectors', async () => {
    const lesson = await ran(true, false, 2);
    await lesson.add('a');

    await lesson.run();

    expect(destroyed.sort()).toEqual([1, 2]);
    expect(lesson.uses()).toEqual(['uses #1', 'uses #2', 'uses #2']);
    expect(lesson.counts()).toEqual(['0', '0', '0']);
  });

  it('destroys its injectors when the lesson is destroyed', async () => {
    const lesson = await ran(true, false, 2);
    destroyed.length = 0;

    lesson.fixture.destroy();

    expect(destroyed.sort()).toEqual([1, 2]);
  });

  it('counts the lesson as done after a run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone('how-many-instances')).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone('how-many-instances')).toBe(true);
  });
});
