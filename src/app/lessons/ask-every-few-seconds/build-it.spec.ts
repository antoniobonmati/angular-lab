/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { AskEveryFewSeconds } from './ask-every-few-seconds';
import { Room } from './poll';

describe('Ask again every few seconds: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(AskEveryFewSeconds);
    fixture.componentRef.setInput('slug', 'ask-every-few-seconds');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/ask-every-few-seconds/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('poll.ts', '@Component')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('pause(this.every)');
  });

  it('asks one at a time, shows each change, and stops asking when the page is gone', async () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(Room);
    const host: HTMLElement = fixture.nativeElement;
    const settle = async (ms: number) => {
      await vi.advanceTimersByTimeAsync(ms);
    };
    const read = () => [...host.querySelectorAll('p')].map((p) => p.textContent?.trim());
    await settle(400); // the first answer is in
    expect(read()).toEqual(['The sensor says: cool', 'Asked 1 times.']);

    await settle(1000); // ask 2 hears the first change
    expect(read()).toEqual(['The sensor says: warm', 'Asked 2 times.']);

    await settle(1000); // ask 3 hears the second change
    expect(read()).toEqual(['The sensor says: hot', 'Asked 3 times.']);

    await settle(1000); // ask 4 hears the third change
    expect(read()).toEqual(['The sensor says: cold', 'Asked 4 times.']);

    fixture.destroy();
    await settle(2000); // nothing asks again, and nothing changes on screen

    expect(read()).toEqual(['The sensor says: cold', 'Asked 4 times.']);
  });
});
