import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { GuardAVisit } from './guard-a-visit';

async function render() {
  const fixture = TestBed.createComponent(GuardAVisit);
  fixture.componentRef.setInput('slug', 'guard-a-visit');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  const page = () => clean(host.querySelector('[data-page]'));
  const shows = (text: string) => vi.waitFor(() => expect(page()).toContain(text));
  return {
    useCanMatch: () => click('input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''));
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    verdict,
    page,
    loads: () => [...host.querySelectorAll('[data-loads] li')].map((line) => clean(line)),
    address: () => clean(host.querySelector('[data-address]')),
    signIn: async () => {
      await click('[data-demo] button');
      await shows('only for the signed in');
    },
    demo: () => host.querySelector('[data-demo] nav'),
    signInButton: () => host.querySelector<HTMLButtonElement>('[data-demo] button')!,
    /** Whether the keyboard is somewhere inside the demo's box. */
    focusInDemo: () =>
      !!host.querySelector('[data-demo]')?.parentElement?.contains(document.activeElement),
    marked: () => host.querySelector('.code mark')?.textContent,
  };
}

describe('Stop or redirect a visit', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it starts the demo', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.demo()).toBeNull();

    await lesson.predict(0);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('canActivate redirects, but the child routes were already loaded', async () => {
    const lesson = await render();
    const address = location.href;
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 0. 1 loader ran.');
    expect(lesson.address()).toContain('/sign-in');
    expect(lesson.page()).toContain('Sign in');
    expect(lesson.loads()).toEqual(['loadChildren']);

    await lesson.signIn();
    expect(lesson.loads()).toEqual(['loadChildren', 'loadComponent']);
    expect(location.href).toBe(address);
  });

  it('canMatch redirects before anything of admin is loaded', async () => {
    const lesson = await render();
    await lesson.useCanMatch();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 0.');
    expect(lesson.address()).toContain('/sign-in');
    expect(lesson.loads()).toEqual([]);
    expect(lesson.marked()).toBe('canMatch: [signedInOnly],');

    await lesson.signIn();
    expect(lesson.loads()).toEqual(['loadChildren', 'loadComponent']);
  });

  it('keeps the focus in the demo when signing in removes the button', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();
    lesson.signInButton().focus();

    await lesson.signIn();

    expect(lesson.focusInDemo()).toBe(true);
  });

  it('asks for a new prediction when the guard changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    expect(lesson.marked()).toBe('canActivate: [signedInOnly],');

    await lesson.useCanMatch();

    expect(lesson.verdict()).toBe('');
    expect(lesson.demo()).toBeNull();
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after a run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone('guard-a-visit')).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone('guard-a-visit')).toBe(true);
  });
});
