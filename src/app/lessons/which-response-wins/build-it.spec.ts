/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { WhichResponseWins } from './which-response-wins';
import { Race } from './race';

describe('Which response wins the race?: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhichResponseWins);
    fixture.componentRef.setInput('slug', 'which-response-wins');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/which-response-wins/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('race.ts', '/** Stands in')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('abortSignal');
  });

  it('keeps the last answer asked for, and counts the one it cancelled', async () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(Race);
    const host: HTMLElement = fixture.nativeElement;
    const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
    const press = async (name: string) => {
      [...host.querySelectorAll('button')].find((b) => b.textContent?.trim() === name)?.click();
      await wait(0);
    };
    const read = () => [...host.querySelectorAll('p')].map((p) => p.textContent?.trim());
    await wait(0);
    expect(read()).toEqual(['Press one.', 'Cancelled: 0']);

    await press('Slow');
    await wait(500);
    await press('Fast');
    await wait(400);
    expect(read()).toEqual(['Fast answered.', 'Cancelled: 1']);

    await wait(3000);
    expect(read()).toEqual(['Fast answered.', 'Cancelled: 1']);
  });
});
