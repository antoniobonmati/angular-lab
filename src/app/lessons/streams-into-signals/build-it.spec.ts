/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { StreamsIntoSignals } from './streams-into-signals';
import { Watch } from './stopwatch';

describe('Streams into signals: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(StreamsIntoSignals);
    fixture.componentRef.setInput('slug', 'streams-into-signals');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows each file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/streams-into-signals/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('stopwatch.ts', '@Service()')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('toSignal(');
  });

  it('counts seconds, stops the stream when hidden, and starts again at 0', async () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(Watch);
    const host: HTMLElement = fixture.nativeElement;
    const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
    const press = async () => {
      host.querySelector('button')?.click();
      await wait(0);
    };
    const read = () => [...host.querySelectorAll('p')].map((p) => p.textContent?.trim());
    await wait(0); // the first render starts the clock
    await wait(3100); // between two ticks, so the last one is rendered
    expect(read()).toEqual(['Seconds: 3', 'Streams stopped: 0']);

    await press();
    expect(read()).toEqual(['Streams stopped: 1']);
    await wait(2000);

    await press();
    expect(read()).toEqual(['Seconds: 0', 'Streams stopped: 1']);
  });
});
