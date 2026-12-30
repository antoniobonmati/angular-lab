/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { TheSameEventTwice } from './the-same-event-twice';
import { PaidCount, PaidOrders } from './paid-count';

describe('The same event twice: the build-it solution', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('shows the source of the solution exactly as it is tested', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(TheSameEventTwice);
    fixture.componentRef.setInput('slug', 'the-same-event-twice');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/the-same-event-twice/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('paid-count.ts', '@Service({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('lastSeen');
  });

  it('counts a repeated paid event once, without any server', () => {
    const paid = new PaidCount();
    paid.hear({ lastEventId: '2' });
    expect(paid.counted()).toBe(1);

    // The server sends the same event again.
    paid.hear({ lastEventId: '2' });
    expect(paid.counted()).toBe(1);

    paid.hear({ lastEventId: '6' });
    expect(paid.counted()).toBe(2);
  });

  it('keeps the count through a drop and a replay', async () => {
    vi.useFakeTimers();
    let sent = 4;
    const events = [
      { id: 1, type: 'order-placed', order: 1 },
      { id: 2, type: 'order-paid', order: 1 },
      { id: 3, type: 'order-placed', order: 2 },
      { id: 4, type: 'order-paid', order: 2 },
      { id: 5, type: 'order-placed', order: 3 },
      { id: 6, type: 'order-paid', order: 3 },
    ];
    const wire = (event: { id: number; type: string; order: number }): string =>
      `id: ${event.id}\nevent: ${event.type}\ndata: ${JSON.stringify({ order: event.order })}\n\n`;
    const server = new DemoEventServer(({ lastEventId, send }) => {
      if (lastEventId === '') return;
      const start = Number(lastEventId) - 1;
      for (const event of events.slice(start, sent)) send(wire(event));
    });
    vi.stubGlobal('EventSource', function (url: string) {
      return server.connect(url);
    });
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PaidOrders);
    await vi.advanceTimersByTimeAsync(0); // the connection opens

    for (const event of events.slice(0, 4)) server.send(wire(event));
    sent = 6;
    server.drop();
    await vi.advanceTimersByTimeAsync(1400); // the page connects again, and the server replays

    const read = () => fixture.nativeElement.querySelector('p')?.textContent?.trim();
    expect(read()).toBe('Paid orders: 3');
    expect(server.requests()).toBe(2);
  });
});
