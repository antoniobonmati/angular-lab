/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { Question } from './solution';
import { UseItWithoutAMouse } from './use-it-without-a-mouse';

describe('Use it without a mouse: the build-it solution', () => {
  afterEach(() => {
    localStorage.clear();
    document.body.innerHTML = '';
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(UseItWithoutAMouse);
    fixture.componentRef.setInput('slug', 'use-it-without-a-mouse');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const text = readFileSync('src/app/lessons/use-it-without-a-mouse/solution.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('aria-expanded');
  });

  it('is a real button: the keyboard reaches it, and it says whether it is open', async () => {
    const fixture = TestBed.createComponent(Question);
    const host: HTMLElement = fixture.nativeElement;
    document.body.append(host);
    await fixture.whenStable();
    const button = host.querySelector('button')!;
    const state = () => [
      button.getAttribute('aria-expanded'),
      host.querySelector<HTMLElement>('#answer')!.hidden,
    ];

    button.focus();
    expect(document.activeElement).toBe(button);
    expect([button.type, button.tabIndex]).toEqual(['button', 0]);
    expect(state()).toEqual(['false', true]);

    button.click();
    await fixture.whenStable();
    expect(state()).toEqual(['true', false]);

    button.click();
    await fixture.whenStable();
    expect(state()).toEqual(['false', true]);
  });
});
