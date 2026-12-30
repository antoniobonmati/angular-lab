/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { OneConnectionManyReaders } from './one-connection-many-readers';
import { OrdersPage } from './orders-feed';

describe('One connection, many readers: the build-it solution', () => {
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
    // The lesson shows the file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/one-connection-many-readers/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('orders-feed.ts', '@Service({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('listen()');
  });

  it('opens one connection for three readers', async () => {
    vi.useFakeTimers();
    const server = new DemoEventServer();
    vi.stubGlobal('EventSource', function (url: string) {
      return server.connect(url);
    });
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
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
    expect(server.requests()).toBe(1);
  });
});
