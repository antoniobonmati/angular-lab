/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { type Accept, DemoEventServer } from '../../demo-api/demo-event-source';
import { BuildTheStateFromEvents } from './build-the-state-from-events';
import { ShopPage } from './orders-state';

const address = 'http://localhost:4300/orders/stream';

describe('Build the state from events: the build-it solution', () => {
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
    const fixture = TestBed.createComponent(BuildTheStateFromEvents);
    fixture.componentRef.setInput('slug', 'build-the-state-from-events');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the whole file, from the first declaration after its imports.
    const file = readFileSync(
      'src/app/lessons/build-the-state-from-events/orders-state.ts',
      'utf8',
    );
    expect(shown).toEqual([file.replace(/^import [^;]*;\n/gm, '').trim()]);
    // The task and the solution use the address of the practice server.
    expect(host.querySelector('app-build-it')?.textContent).toContain(address);
    expect(shown[0]).toContain(`new EventSource('${address}')`);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('reduce(');
  });

  const open = async () => {
    vi.useFakeTimers();
    const practice = practiceServer();
    const fixture = TestBed.createComponent(ShopPage);
    await vi.advanceTimersByTimeAsync(0); // the connection opens
    const send = async (id: number, type: string, order: number) => {
      practice.server.send(`id: ${id}\nevent: ${type}\ndata: {"order":${order}}\n\n`);
      await vi.advanceTimersByTimeAsync(0); // the page draws
    };
    const read = () =>
      [...fixture.nativeElement.querySelectorAll('p')].map((p) => p.textContent?.trim());
    return { ...practice, fixture, send, read };
  };

  it('builds the state in the listener, derives with computed, and closes', async () => {
    const { server, addresses, fixture, send, read } = await open();

    await send(1, 'order-placed', 1);
    await send(2, 'order-paid', 1);
    expect(read()).toEqual(['Placed: 1', 'Paid: 1', 'Shipped: 0', 'On their way: 1']);
    await send(3, 'order-shipped', 1);
    expect(read()).toEqual(['Placed: 1', 'Paid: 1', 'Shipped: 1', 'On their way: 0']);
    expect(addresses).toEqual([address]);
    expect(server.requests()).toBe(1);

    fixture.destroy();

    expect(server.open()).toBe(0);
  });

  it('counts only the orders it saw placed, when it joins late', async () => {
    const { send, read } = await open();

    await send(30, 'order-shipped', 10);
    await send(31, 'order-paid', 11);
    expect(read()).toEqual(['Placed: 0', 'Paid: 0', 'Shipped: 0', 'On their way: 0']);
    await send(32, 'order-shipped', 11);
    await send(33, 'order-placed', 12);
    await send(34, 'order-paid', 12);

    expect(read()).toEqual(['Placed: 1', 'Paid: 1', 'Shipped: 0', 'On their way: 1']);
  });
});
