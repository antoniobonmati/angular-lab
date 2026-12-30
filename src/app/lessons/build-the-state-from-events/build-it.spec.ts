/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { BuildTheStateFromEvents } from './build-the-state-from-events';
import { ShopPage } from './orders-state';

describe('Build the state from events: the build-it solution', () => {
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
    // The lesson shows the file without its import lines.
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/build-the-state-from-events/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([source('orders-state.ts', '@Service({')]);
    expect(host.querySelector('app-build-it mark')?.textContent).toContain('reduce(');
  });

  it('builds the state in the listener, and derives with computed', async () => {
    vi.useFakeTimers();
    const server = new DemoEventServer();
    vi.stubGlobal('EventSource', function (url: string) {
      return server.connect(url);
    });
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ShopPage);
    await vi.advanceTimersByTimeAsync(0); // the connection opens
    server.send('id: 1\nevent: order-placed\ndata: {"order":1}\n\n');
    server.send('id: 2\nevent: order-paid\ndata: {"order":1}\n\n');
    await vi.advanceTimersByTimeAsync(0); // the page draws

    const read = () =>
      [...fixture.nativeElement.querySelectorAll('p')].map((p) => p.textContent?.trim());
    expect(read()).toEqual(['Placed: 1', 'Paid: 1', 'Shipped: 0', 'On their way: 1']);

    server.send('id: 3\nevent: order-shipped\ndata: {"order":1}\n\n');
    await vi.advanceTimersByTimeAsync(0); // the page draws
    expect(read()).toEqual(['Placed: 1', 'Paid: 1', 'Shipped: 1', 'On their way: 0']);
    expect(server.requests()).toBe(1);
  });
});
