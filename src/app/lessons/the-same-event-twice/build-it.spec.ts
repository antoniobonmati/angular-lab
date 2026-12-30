/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { type Accept, DemoEventServer } from '../../demo-api/demo-event-source';
import { TheSameEventTwice } from './the-same-event-twice';
import { PaidOrders } from './paid-count';

const address = 'http://localhost:4300/orders/stream';

describe('The same event twice: the build-it solution', () => {
  /** Stands for the practice server: the solution's EventSource connects to it. */
  function practiceServer(accept?: Accept) {
    const server = new DemoEventServer(accept);
    const addresses: string[] = [];
    vi.stubGlobal('EventSource', function (url: string) {
      addresses.push(url);
      return server.connect(url);
    });
    return { server, addresses };
  }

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
    // The lesson shows the whole file, from the first declaration after its imports.
    const file = readFileSync('src/app/lessons/the-same-event-twice/paid-count.ts', 'utf8');
    expect(shown).toEqual([file.replace(/^import [^;]*;\n/gm, '').trim()]);
    // The task and the solution use the address of the practice server.
    expect(host.querySelector('app-build-it')?.textContent).toContain(address);
    expect(shown[0]).toContain(`new EventSource('${address}')`);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('lastSeen');
  });

  const open = async (accept?: Accept) => {
    vi.useFakeTimers();
    const practice = practiceServer(accept);
    const fixture = TestBed.createComponent(PaidOrders);
    await vi.advanceTimersByTimeAsync(0); // the connection opens
    const paid = async (id: number) => {
      practice.server.send(`id: ${id}\nevent: order-paid\ndata: {"order":1}\n\n`);
      await vi.advanceTimersByTimeAsync(0); // the page draws
    };
    const read = () => fixture.nativeElement.querySelector('p')?.textContent?.trim();
    return { ...practice, fixture, paid, read };
  };

  it('counts each id once, also when an older one comes again, and closes', async () => {
    const { server, addresses, fixture, paid, read } = await open();

    for (const id of [2, 5, 2, 5]) await paid(id);

    expect(read()).toBe('Paid orders: 2');
    expect(addresses).toEqual([address]);

    fixture.destroy();

    expect(server.open()).toBe(0);
  });

  it('lets the visitor hear the last event again, and ignores it', async () => {
    const { fixture, paid, read } = await open();
    const again = () => fixture.nativeElement.querySelector('button').click();
    again(); // nothing was heard yet
    await paid(2);

    again();
    again();
    await vi.advanceTimersByTimeAsync(0);

    expect(read()).toBe('Paid orders: 1');
  });

  it('keeps the count through a drop and a replay', async () => {
    let sent = 4;
    const events = [2, 4, 6];
    const wire = (id: number) => `id: ${id}\nevent: order-paid\ndata: {"order":${id / 2}}\n\n`;
    const { server, read } = await open(({ lastEventId, send }) => {
      if (lastEventId === '') return;
      // In doubt: it sends the last one again, with everything after it.
      for (const id of events.filter((id) => id >= Number(lastEventId) && id <= sent)) {
        send(wire(id));
      }
    });

    for (const id of [2, 4]) server.send(wire(id));
    sent = 6;
    server.drop();
    await vi.advanceTimersByTimeAsync(1400); // the page connects again, and the server replays

    expect(read()).toBe('Paid orders: 3');
    expect(server.requests()).toBe(2);
  });
});
