/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ShowItBeforeTheServerAnswers } from './show-it-before-the-server-answers';
import { Todos } from './solution/todos';

describe('Show it before the server answers: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ShowItBeforeTheServerAnswers);
    fixture.componentRef.setInput('slug', 'show-it-before-the-server-answers');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const text = readFileSync(
      'src/app/lessons/show-it-before-the-server-answers/solution/todos.ts',
      'utf8',
    );
    expect(shown).toEqual([text.trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('this.replace(todo);');
  });

  it('ticks at once, and takes the tick back when the server says no', async () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(Todos);
    const host: HTMLElement = fixture.nativeElement;
    const settle = async (ms = 0) => {
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
    };
    const buttons = () => [...host.querySelectorAll('button')];
    const ticked = () => buttons().map((button) => button.getAttribute('aria-pressed'));
    const alert = () => host.querySelector('[role="alert"]')?.textContent?.trim();
    await settle();

    buttons()[0].click();
    buttons()[1].click();
    await settle();
    expect(ticked()).toEqual(['true', 'true']);
    // A second press while the first is saving changes nothing.
    buttons()[1].click();
    await settle();
    expect(ticked()).toEqual(['true', 'true']);
    await settle(1000);

    expect(ticked()).toEqual(['true', 'false']);
    expect(alert()).toBe('“Call the bank” was not saved.');
  });
});
