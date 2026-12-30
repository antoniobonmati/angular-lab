/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { type Accept, DemoEventServer } from '../../demo-api/demo-event-source';
import { OneConnectionManyReaders } from './one-connection-many-readers';
import { OrdersPage } from './orders-feed';

const address = 'http://localhost:4300/orders/stream';

describe('One connection, many readers: the build-it solution', () => {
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
    const fixture = TestBed.createComponent(OneConnectionManyReaders);
    fixture.componentRef.setInput('slug', 'one-connection-many-readers');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the whole file, from the first declaration after its imports.
    const file = readFileSync('src/app/lessons/one-connection-many-readers/orders-feed.ts', 'utf8');
    expect(shown).toEqual([file.replace(/^import [^;]*;\n/gm, '').trim()]);
    // The task and the solution use the address of the practice server.
    expect(host.querySelector('app-build-it')?.textContent).toContain(address);
    expect(shown[0]).toContain(`new EventSource('${address}')`);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('listen()');
  });

  it('opens one connection for three readers, and closes it', async () => {
    vi.useFakeTimers();
    const { server, addresses } = practiceServer();
    const fixture = TestBed.createComponent(OrdersPage);
    await vi.advanceTimersByTimeAsync(0); // the connection opens
    server.send('id: 2\nevent: order-paid\ndata: {"order":1}\n\n');
    server.send('id: 3\nevent: order-placed\ndata: {"order":2}\n\n');
    await vi.advanceTimersByTimeAsync(0); // the readers draw

    const read = () =>
      [...fixture.nativeElement.querySelectorAll('p')].map((p) => p.textContent?.trim());
    expect(read()).toEqual([
      'Last event: Order 2 was placed',
      'Orders placed: 1',
      'Orders paid: 1',
    ]);
    expect(addresses).toEqual([address]);
    expect(server.requests()).toBe(1);

    fixture.destroy();

    expect(server.open()).toBe(0);
  });
});
