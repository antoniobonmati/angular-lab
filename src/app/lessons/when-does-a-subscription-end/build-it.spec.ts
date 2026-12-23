/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { WhenDoesASubscriptionEnd } from './when-does-a-subscription-end';
import { StopwatchPage } from './stopwatch';

describe('When does a subscription end?: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhenDoesASubscriptionEnd);
    fixture.componentRef.setInput('slug', 'when-does-a-subscription-end');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file from its class on, without the import lines.
    const text = readFileSync('src/app/lessons/when-does-a-subscription-end/stopwatch.ts', 'utf8');
    expect(shown).toEqual([text.slice(text.indexOf('@Component({')).trim()]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('takeUntilDestroyed()');
  });

  async function open() {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(StopwatchPage);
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

  it('counts while shown, and logs nothing once hidden', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const page = await open();

    await page.press();
    await page.settle(3000);
    expect(page.text('p')).toBe('3 seconds');
    expect(log).toHaveBeenCalledTimes(3);
    await page.press();
    await page.settle(5000);

    expect(page.text('p')).toBeUndefined();
    expect(log).toHaveBeenCalledTimes(3);
    log.mockRestore();
  });
});
