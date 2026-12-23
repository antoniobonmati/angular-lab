import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, RouterLink } from '@angular/router';
import { Progress } from '../../progress';
import { UseItWithoutAMouse } from './use-it-without-a-mouse';

const slug = 'use-it-without-a-mouse';

async function render() {
  const fixture = TestBed.createComponent(UseItWithoutAMouse);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  document.body.append(host);
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    host,
    click,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: () => click('.run'),
    actions: () => [...host.querySelectorAll<HTMLElement>('.demo .action')],
    said: () => host.querySelector('.demo [role="status"]')?.textContent?.trim(),
    inert: () => host.querySelector('.demo')?.hasAttribute('inert'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('Use it without a mouse', () => {
  afterEach(() => {
    localStorage.clear();
    document.body.innerHTML = '';
  });

  it('shows three actions and asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.actions().map((action) => action.textContent?.trim())).toEqual([
      'Read',
      'Share',
      'Remove',
    ]);
    expect([lesson.inert(), lesson.runDisabled(), lesson.verdict()]).toEqual([true, true, '']);
  });

  it('reaches none of the three divs, though a click works', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It is 0.');
    expect(lesson.inert()).toBe(false);
    expect(lesson.actions().map((action) => action.tagName)).toEqual(['DIV', 'DIV', 'DIV']);
    lesson.actions()[1].click();
    await vi.waitFor(() => expect(lesson.said()).toBe('You pressed Share.'));
  });

  it('reaches all three once they are buttons, and gives the focus back', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);
    const run = lesson.host.querySelector<HTMLButtonElement>('.run')!;
    run.focus();

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(document.activeElement).toBe(run);
    expect(lesson.actions().map((action) => action.tagName)).toEqual([
      'BUTTON',
      'BUTTON',
      'BUTTON',
    ]);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked(), lesson.runDisabled(), lesson.said()]).toEqual([
      '',
      0,
      true,
      'Nothing pressed yet.',
    ]);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says.
describe('Use it without a mouse: the claims', () => {
  it('filters a key event by name, so (keydown.space) hears only the space bar', async () => {
    @Component({ template: '<div tabindex="0" (keydown.space)="count = count + 1"></div>' })
    class Host {
      count = 0;
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const div: HTMLElement = fixture.nativeElement.querySelector('div');

    div.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    div.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));

    expect(fixture.componentInstance.count).toBe(1);
  });

  it('gives a routerLink on <a> a real address', async () => {
    @Component({ imports: [RouterLink], template: '<a routerLink="/books">Books</a>' })
    class Host {}
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toBe('/books');
  });
});
