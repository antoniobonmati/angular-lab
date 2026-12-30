/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { type Accept, DemoEventServer } from '../../demo-api/demo-event-source';
import { SayWhatHappened } from './say-what-happened';
import { CheckoutPage } from './paid-orders';

const address = 'http://localhost:4300/orders/stream';

describe('Say what happened: the build-it solution', () => {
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
    const fixture = TestBed.createComponent(SayWhatHappened);
    fixture.componentRef.setInput('slug', 'say-what-happened');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    // The lesson shows the whole file, from the first declaration after its imports.
    const file = readFileSync('src/app/lessons/say-what-happened/paid-orders.ts', 'utf8');
    expect(shown).toEqual([file.replace(/^import [^;]*;\n/gm, '').trim()]);
    // The task and the solution use the address of the practice server.
    expect(host.querySelector('app-build-it')?.textContent).toContain(address);
    expect(shown[0]).toContain(`new EventSource('${address}')`);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('Subject<number>');
  });

  it('shows the paid order in two parts, and closes its connection', async () => {
    vi.useFakeTimers();
    const { server, addresses } = practiceServer();
    const fixture = TestBed.createComponent(CheckoutPage);
    await vi.advanceTimersByTimeAsync(0); // the connection opens
    server.send('id: 2\nevent: order-paid\ndata: {"order":7}\n\n');
    await vi.advanceTimersByTimeAsync(0); // the parts draw

    const read = () =>
      [...fixture.nativeElement.querySelectorAll('p')].map((p) => p.textContent?.trim());
    expect(read()).toEqual(['Status: order 7 was paid', 'Paid orders: 1, the last was order 7']);
    expect(addresses).toEqual([address]);
    expect(server.open()).toBe(1);

    fixture.destroy();

    expect(server.open()).toBe(0);
  });

  it('says how long the visitor waits: an order is paid every six seconds', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SayWhatHappened);
    fixture.componentRef.setInput('slug', 'say-what-happened');
    await fixture.whenStable();

    const done = fixture.nativeElement.querySelector('app-build-it .done').textContent;
    expect(done).toContain('Within six seconds');
  });
});
