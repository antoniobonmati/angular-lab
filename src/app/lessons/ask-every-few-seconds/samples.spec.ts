/// <reference types="node" />
// The two ways of "The code behind it": what the lesson shows is what runs here.
import { readFileSync } from 'node:fs';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AskEveryFewSeconds } from './ask-every-few-seconds';
import { ExhaustPoll, WaitingPoll } from './samples';

const flat = (code: string) => code.replace(/^\s+/gm, '').trim();

describe('Ask again every few seconds: the code behind it', () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('shows lines of the tested file', async () => {
    const fixture = TestBed.createComponent(AskEveryFewSeconds);
    fixture.componentRef.setInput('slug', 'ask-every-few-seconds');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const shown = [...host.querySelectorAll('.code code')].map((code) => code.textContent!);
    const file = flat(readFileSync('src/app/lessons/ask-every-few-seconds/samples.ts', 'utf8'));

    expect(shown.length).toBe(2);
    for (const code of shown) expect(file).toContain(flat(code));
  });

  const ways: [string, Type<unknown>][] = [
    ['waiting after the answer', WaitingPoll],
    ['exhaustMap', ExhaustPoll],
  ];
  for (const [name, way] of ways) {
    it(`${name}: one ask at a time, on after a failure, and none after destroy`, async () => {
      vi.useFakeTimers();
      TestBed.configureTestingModule({
        providers: [provideHttpClient(), provideHttpClientTesting()],
      });
      const http = TestBed.inject(HttpTestingController);
      const fixture = TestBed.createComponent(way);
      const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
      const asks = () => http.match('/api/value');
      await wait(1100);
      const [first, ...more] = asks();
      expect(more).toEqual([]);

      await wait(3000); // a slow answer: no second ask while the first is out
      expect(asks()).toEqual([]);
      first.flush('', { status: 500, statusText: 'Down' });
      await wait(1100);
      const [second] = asks();
      second.flush('warm');
      await wait(10);
      expect((fixture.nativeElement as HTMLElement).textContent?.trim()).toBe('warm');

      fixture.destroy();
      await wait(5000);
      expect(asks()).toEqual([]);
    });
  }
});
