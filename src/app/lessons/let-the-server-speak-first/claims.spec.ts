// What the lesson says about EventSource and resource({stream}), checked against the installed
// version and a browser-shaped connection.
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { Injectable, Injector, inject, resource } from '@angular/core';
import type { ResourceStreamItem } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Observable, fromEvent, map, Subject, takeUntil } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

interface Update {
  readonly order: number;
}

const settled = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

describe('Let the server speak first: in depth', () => {
  it('wraps a stream of events in resource({stream}): the value follows the events', async () => {
    const server = new DemoEventServer();
    @Injectable()
    class Page {
      private readonly injector = inject(Injector);
      readonly orders = resource({
        stream: () => {
          const source = server.connect('/api/orders');
          const stop = new Subject<void>();
          const items: Observable<ResourceStreamItem<Update | null>> = fromEvent<MessageEvent>(
            source,
            'order-paid',
          ).pipe(
            map((event) => ({ value: JSON.parse(event.data) as Update })),
            takeUntil(stop),
          );
          return toSignal(items, {
            initialValue: { value: null },
            injector: this.injector,
          });
        },
      });
    }
    TestBed.configureTestingModule({ providers: [Page] });
    const page = TestBed.inject(Page);
    TestBed.tick();
    await settled(); // the connection opens before anything is sent
    expect(page.orders.value()).toBeNull();

    server.send('event: order-paid\ndata: {"order":1}\n\n');
    await settled();
    TestBed.tick();
    expect(page.orders.value()).toEqual({ order: 1 });

    server.send('event: order-paid\ndata: {"order":2}\n\n');
    await settled();
    TestBed.tick();
    expect(page.orders.value()).toEqual({ order: 2 });
    server.close();
  });

  it('resource({stream}) takes an {error} item as a failure', async () => {
    const items = new Subject<ResourceStreamItem<Update | null>>();
    @Injectable()
    class Page {
      private readonly injector = inject(Injector);
      readonly orders = resource({
        stream: () =>
          toSignal(items as Observable<ResourceStreamItem<Update | null>>, {
            initialValue: { value: null },
            injector: this.injector,
          }),
      });
    }
    TestBed.configureTestingModule({ providers: [Page] });
    const page = TestBed.inject(Page);
    TestBed.tick();

    items.next({ value: { order: 1 } });
    await settled();
    TestBed.tick();
    expect(page.orders.value()).toEqual({ order: 1 });

    items.next({ error: new Error('line down') });
    await settled();
    TestBed.tick();
    expect(page.orders.status()).toBe('error');
    expect(page.orders.error()?.message).toBe('line down');
  });

  it('a named event reaches only the listeners of its name', async () => {
    const server = new DemoEventServer();
    const source = server.connect();
    const heard: string[] = [];
    source.onmessage = (event) => heard.push(`message ${event.data}`);
    source.addEventListener('order-paid', (event) => heard.push(`paid ${event.data}`));
    await settled();
    server.send('event: order-paid\ndata: 1\n\n');
    server.send('data: plain\n\n');
    await settled();

    expect(heard).toEqual(['paid 1', 'message plain']);
    server.close();
  });

  it('the connection reconnects by itself after a drop, and sends the last id', async () => {
    const ids: string[] = [];
    const server = new DemoEventServer(({ lastEventId }) => {
      ids.push(lastEventId);
    });
    const source = server.connect();
    await settled();
    server.send('id: 9\ndata: x\n\n');
    await settled();

    server.drop();
    await settled(1200);

    expect(source.readyState).toBe(1); // OPEN again
    expect(ids).toEqual(['', '9']);
    server.close();
  });

  it('the demo connection is one way, like the real EventSource', () => {
    // The browser's EventSource has no send() either: the HTML standard defines none.
    const server = new DemoEventServer();
    const source = server.connect() as unknown as Record<string, unknown>;

    expect(source['send']).toBeUndefined();
    server.close();
  });
});
