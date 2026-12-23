import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { GuideFocusAnnounceChanges } from './guide-focus-announce-changes';

const slug = 'guide-focus-announce-changes';

async function render() {
  const fixture = TestBed.createComponent(GuideFocusAnnounceChanges);
  fixture.componentRef.setInput('slug', slug);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const click = async (selector: string) => {
    find(selector).focus();
    find(selector).click();
    await fixture.whenStable();
  };
  return {
    host,
    click,
    find,
    run: () => click('.run'),
    toggle: () => click('.switch input'),
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    tasks: () => [...host.querySelectorAll('.demo li .task')].map((task) => clean(task)),
    status: () => clean(host.querySelector('.demo [role="status"]')),
    focused: () => document.activeElement?.getAttribute('aria-label') ?? document.activeElement,
  };
}

const remove = (task: string) => `[aria-label="Delete ${task}"]`;

describe('Guide focus, announce changes', () => {
  afterEach(() => {
    localStorage.clear();
    document.body.replaceChildren();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('loses the focus when it moves it before the render, and gives it back to Run', async () => {
    const lesson = await render();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 0.');
    expect(lesson.tasks()).toEqual(['Water plants', 'Buy bread']);
    expect(lesson.status()).toBe('Deleted Call the bank. 2 left.');
    expect(document.activeElement).toBe(lesson.find('.run'));

    await lesson.click(remove('Water plants'));
    expect(lesson.focused()).toBe(document.body);
  });

  it('lands on the next task when it moves the focus after the render', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(0);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 0. It is 2.');
    expect(lesson.verdict()).toContain('Delete Buy bread');
    expect(document.activeElement).toBe(lesson.find('.run'));

    await lesson.click(remove('Water plants'));
    expect(lesson.focused()).toBe('Delete Buy bread');
    expect(lesson.status()).toBe('Deleted Water plants. 1 left.');

    await lesson.click(remove('Buy bread'));
    expect(document.activeElement).toBe(lesson.find('.demo .again'));
    await lesson.click('.demo .again');
    expect(lesson.tasks()).toEqual(['Water plants', 'Call the bank', 'Buy bread']);
  });

  it('draws a new list even when Run comes before the page caught up', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();
    await lesson.click(remove('Water plants'));

    // No waiting: the switch, the prediction and Run arrive before Angular renders.
    lesson.find('.switch input').click();
    lesson.find('input[name="prediction"][value="2"]').click();
    await lesson.click('.run');

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.tasks()).toEqual(['Water plants', 'Buy bread']);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
