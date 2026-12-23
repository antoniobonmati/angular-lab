import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { OneLayoutEveryScreen } from './one-layout-every-screen';

const slug = 'one-layout-every-screen';

/**
 * jsdom lays nothing out, so this stands in for the browser: three fixed columns put the cards
 * on one line, a grid that decides for itself puts them under each other. The browser tests
 * measure the real layout.
 */
function layOut(): void {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const list = this.parentElement!;
    const index = [...list.children].indexOf(this);
    return { top: list.classList.contains('flexible') ? index * 50 : 0 } as DOMRect;
  });
}

async function render() {
  const fixture = TestBed.createComponent(OneLayoutEveryScreen);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    host,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: () => click('.run'),
    cards: () => host.querySelectorAll('.demo li').length,
    narrow: () => host.querySelector('.demo')?.classList.contains('narrow'),
    flexible: () => host.querySelector('.demo ul')?.classList.contains('flexible'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('One layout, every screen', () => {
  beforeEach(layOut);
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the shelf wide and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect([lesson.cards(), lesson.narrow(), lesson.flexible()]).toEqual([3, false, false]);
    expect([lesson.runDisabled(), lesson.verdict()]).toEqual([true, '']);
  });

  it('keeps all 3 cards on one line when the columns are fixed', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.narrow()).toBe(true);
    expect(lesson.verdict()).toContain('You said 1. It is 3.');
  });

  it('puts 1 card on a line when the grid decides', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(1);

    await lesson.run();

    expect([lesson.narrow(), lesson.flexible()]).toEqual([true, true]);
    expect(lesson.verdict()).toContain('Right: 1.');
  });

  it('goes back to a wide shelf when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked(), lesson.runDisabled(), lesson.narrow()]).toEqual([
      '',
      0,
      true,
      false,
    ]);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
