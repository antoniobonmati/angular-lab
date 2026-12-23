/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { AnimateWhatEntersAndLeaves } from './animate-what-enters-and-leaves';
import { Messages } from './solution';

// The fades need a real browser: e2e/consolidation/interfaces-for-everyone.spec.ts watches them.
describe('Animate what enters and leaves: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested, and runs it', async () => {
    const fixture = TestBed.createComponent(AnimateWhatEntersAndLeaves);
    fixture.componentRef.setInput('slug', 'animate-what-enters-and-leaves');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const text = readFileSync('src/app/lessons/animate-what-enters-and-leaves/solution.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('animate.leave');
    expect(host.querySelector('app-build-it app-messages')).not.toBeNull();
  });

  it('adds a message and dismisses it', async () => {
    const fixture = TestBed.createComponent(Messages);
    const host: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    const messages = () =>
      [...host.querySelectorAll('li span')].map((message) => message.textContent?.trim());
    const press = async (label: string) => {
      host.querySelector<HTMLButtonElement>(label)!.click();
      await fixture.whenStable();
    };

    expect(messages()).toEqual(['Message 1']);
    await press('.add');
    expect(messages()).toEqual(['Message 1', 'Message 2']);
    await press('[aria-label="Dismiss message 1"]');
    expect(messages()).toEqual(['Message 2']);
  });
});
