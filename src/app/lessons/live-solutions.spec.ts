// What every "Now build it" solution with an EventSource must do in the visitor's own project:
// ask the practice server, not their own site, and close the connection when it goes.
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DemoEventServer } from '../demo-api/demo-event-source';
import { ShopPage } from './build-the-state-from-events/orders-state';
import { ReconnectLog } from './come-back-without-losing-events/reconnect-log';
import { TypedOrders } from './give-every-event-a-name/typed-orders';
import { OrdersLive } from './let-the-server-speak-first/live-orders';
import { OrdersPage } from './one-connection-many-readers/orders-feed';
import { CheckoutPage } from './say-what-happened/paid-orders';
import { PaidOrders } from './the-same-event-twice/paid-count';
import { Orders } from './what-an-event-looks-like/orders';

describe('The solutions with an EventSource', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it.each<[string, Type<unknown>]>([
    ['let-the-server-speak-first', OrdersLive],
    ['what-an-event-looks-like', Orders],
    ['give-every-event-a-name', TypedOrders],
    ['come-back-without-losing-events', ReconnectLog],
    ['say-what-happened', CheckoutPage],
    ['build-the-state-from-events', ShopPage],
    ['one-connection-many-readers', OrdersPage],
    ['the-same-event-twice', PaidOrders],
  ])('%s asks the practice server and closes when it goes', async (_, page) => {
    vi.useFakeTimers();
    const server = new DemoEventServer();
    const urls: string[] = [];
    vi.stubGlobal('EventSource', function (url: string) {
      urls.push(url);
      return server.connect(url);
    });
    const fixture = TestBed.createComponent(page);
    await vi.advanceTimersByTimeAsync(20);
    expect.soft(urls).toEqual(['http://localhost:4300/orders/stream']);
    expect.soft(server.open()).toBe(1);

    fixture.destroy();
    TestBed.resetTestingModule();

    expect(server.open()).toBe(0);
    server.close();
  });
});
