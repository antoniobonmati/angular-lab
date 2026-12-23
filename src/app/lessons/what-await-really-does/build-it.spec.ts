/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { WhatAwaitReallyDoes } from './what-await-really-does';
import { SaveButton } from './save-button';

describe('What does await really do?: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhatAwaitReallyDoes);
    fixture.componentRef.setInput('slug', 'what-await-really-does');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/what-await-really-does/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('save-button.ts', '@Component({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain(
      'this.saving.set(true);',
    );
  });

  it('says Saving at once, and two presses save once', async () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(SaveButton);
    const host: HTMLElement = fixture.nativeElement;
    const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
    await wait(0);
    const save = host.querySelector('button')!;
    const times = () => host.querySelector('p')?.textContent?.trim();

    // Both presses arrive before Angular renders: only the flag set before await stops the second.
    save.click();
    save.click();
    await wait(50);
    expect(save.textContent?.trim()).toBe('Saving…');
    expect(times()).toBe('Saved 0 times');

    await wait(1500);
    expect(save.textContent?.trim()).toBe('Save');
    expect(times()).toBe('Saved 1 times');
  });
});
