/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { StopwatchPage } from './stopwatch-page';
import { WhenAnInstanceDies } from './when-an-instance-dies';

async function stopwatchPage() {
  const fixture = TestBed.createComponent(StopwatchPage);
  await fixture.whenStable();
  // Faked only now: becoming stable needs real timers, and nothing ticks before the first press.
  vi.useFakeTimers();
  const host: HTMLElement = fixture.nativeElement;
  return {
    toggle: async () => {
      host.querySelector('button')?.click();
      fixture.detectChanges();
    },
    shown: () => host.querySelector('app-stopwatch')?.textContent?.trim(),
    wait: async (seconds: number) => {
      await vi.advanceTimersByTimeAsync(seconds * 1000);
      fixture.detectChanges();
    },
  };
}

describe('When does an instance die? The build-it solution', () => {
  let ticks: number;

  beforeEach(() => {
    ticks = 0;
    vi.spyOn(console, 'log').mockImplementation((line) => {
      if (line === 'tick') ticks++;
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhenAnInstanceDies);
    fixture.componentRef.setInput('slug', 'when-an-instance-dies');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file from its class on, without the import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/when-an-instance-dies/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('ticker.ts', '@Service('),
      source('stopwatch.ts', '@Component({'),
      source('stopwatch-page.ts', '@Component({'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toBe(
      'inject(DestroyRef).onDestroy(() => clearInterval(id));',
    );
  });

  it('ticks while it is shown, and stops when it is hidden', async () => {
    const page = await stopwatchPage();

    await page.toggle();
    await page.wait(3);
    expect(page.shown()).toBe('3 s');
    expect(ticks).toBe(3);

    await page.toggle();
    await page.wait(5);
    expect(page.shown()).toBeUndefined();
    expect(ticks).toBe(3);

    // A new stopwatch has a new ticker, and it is the only one running.
    await page.toggle();
    await page.wait(2);
    expect(page.shown()).toBe('2 s');
    expect(ticks).toBe(5);
  });

  it('without the marked line, a hidden stopwatch keeps ticking', async () => {
    const page = await stopwatchPage();
    vi.spyOn(globalThis, 'clearInterval').mockImplementation(() => undefined);

    await page.toggle();
    await page.wait(1);
    await page.toggle();
    await page.wait(4);

    expect(ticks).toBe(5);
    vi.clearAllTimers();
  });
});
