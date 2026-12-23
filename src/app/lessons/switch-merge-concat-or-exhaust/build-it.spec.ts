/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { SwitchMergeConcatOrExhaust } from './switch-merge-concat-or-exhaust';
import { SaveButton } from './save-button';

describe('Switch, merge, concat or exhaust?: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(SwitchMergeConcatOrExhaust);
    fixture.componentRef.setInput('slug', 'switch-merge-concat-or-exhaust');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file from its class on, without the import lines.
    const text = readFileSync(
      'src/app/lessons/switch-merge-concat-or-exhaust/save-button.ts',
      'utf8',
    );
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('exhaustMap(');
  });

  async function open() {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(SaveButton);
    const host: HTMLElement = fixture.nativeElement;
    const settle = async (ms = 0) => {
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
    };
    await settle();
    return {
      fixture,
      host,
      settle,
      press: async () => {
        host.querySelector('button')!.click();
        await settle();
      },
      text: (selector: string) => host.querySelector(selector)?.textContent?.trim(),
    };
  }

  it('saves once for three quick presses, and again for a later one', async () => {
    const page = await open();
    const saved = () => page.text('[role="status"]');

    await page.press();
    await page.press();
    await page.press();
    expect(saved()).toBe('Saving…');
    await page.settle(1000);
    expect(saved()).toBe('Saved 1 time');
    await page.settle(3000);
    expect(saved()).toBe('Saved 1 time');

    await page.press();
    await page.settle(1000);

    expect(saved()).toBe('Saved 2 times');
  });
});
