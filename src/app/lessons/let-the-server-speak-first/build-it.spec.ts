/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { TestBed } from '@angular/core/testing';
import { LetTheServerSpeakFirst } from './let-the-server-speak-first';
import { OrdersLive } from './live-orders';

describe('Let the server speak first: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows server.mjs and the solution exactly as they are on disk', async () => {
    const fixture = TestBed.createComponent(LetTheServerSpeakFirst);
    fixture.componentRef.setInput('slug', 'let-the-server-speak-first');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const whole = (file: string) => readFileSync(file, 'utf8').trim();
    expect(shown[0]).toBe(whole('src/app/lessons/let-the-server-speak-first/server.mjs'));
    // The lesson shows the solution without its import lines.
    const solution = readFileSync(
      'src/app/lessons/let-the-server-speak-first/live-orders.ts',
      'utf8',
    );
    expect(shown[1]).toBe(solution.slice(solution.indexOf('@Component')).trim());
    const marks = [...host.querySelectorAll('app-build-it mark')].map((mark) =>
      mark.textContent?.trim(),
    );
    expect(marks).toContain('text/event-stream');
    expect(marks).toContain('new EventSource');
  });

  it('hears the named events, reconnects after a drop, and stops when the page closes', async () => {
    vi.useFakeTimers();
    const server = new DemoEventServer();
    vi.stubGlobal('EventSource', function fake(url: string) {
      return server.connect(url) as unknown as EventSource;
    });
    const fixture = TestBed.createComponent(OrdersLive);
    const host: HTMLElement = fixture.nativeElement;
    const lines = () => [...host.querySelectorAll('li')].map((li) => li.textContent?.trim());
    await vi.advanceTimersByTimeAsync(0);

    server.send('id: 1\nevent: order-placed\ndata: {"order":1}\n\n');
    server.send('id: 2\nevent: order-paid\ndata: {"order":1}\n\n');
    await vi.advanceTimersByTimeAsync(0);
    expect(lines()).toEqual(['order-placed: order 1', 'order-paid: order 1']);

    server.drop();
    await vi.advanceTimersByTimeAsync(1200);
    expect(server.requests()).toBe(2); // the EventSource connected again by itself

    server.send('id: 3\nevent: order-shipped\ndata: {"order":1}\n\n');
    await vi.advanceTimersByTimeAsync(0);
    expect(lines()).toEqual([
      'order-placed: order 1',
      'order-paid: order 1',
      'order-shipped: order 1',
    ]);

    fixture.destroy();
    server.drop();
    await vi.advanceTimersByTimeAsync(5000);
    expect(server.requests()).toBe(2); // nothing reconnects: the page closed its source
    server.close();
  });
});
