import { Component, DestroyRef, Service, inject, signal } from '@angular/core';

export type OrderEventType = 'order-placed' | 'order-paid' | 'order-shipped';

export const describe = (type: OrderEventType, order: number): string => {
  if (type === 'order-placed') return `Order ${order} was placed`;
  if (type === 'order-paid') return `Order ${order} was paid`;
  return `Order ${order} was shipped`;
};

@Service({ autoProvided: false })
export class OrdersFeed {
  readonly last = signal('no events yet');
  readonly placed = signal(0);
  readonly paid = signal(0);
  private source?: EventSource;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.source?.close());
  }

  /** Opens the one connection, however many readers inject this service. */
  listen(): void {
    this.source = new EventSource('http://localhost:4300/orders/stream');
    const hear = (event: MessageEvent<string>): void => {
      const { order } = JSON.parse(event.data) as { order: number };
      if (event.type === 'order-placed') this.placed.update((placed) => placed + 1);
      if (event.type === 'order-paid') this.paid.update((paid) => paid + 1);
      this.last.set(describe(event.type as OrderEventType, order));
    };
    for (const name of ['order-placed', 'order-paid', 'order-shipped']) {
      this.source.addEventListener(name, hear);
    }
  }
}

@Component({
  selector: 'app-feed-latest',
  template: '<p>Last event: {{ feed.last() }}</p>',
})
export class FeedLatest {
  protected readonly feed = inject(OrdersFeed);
}

@Component({
  selector: 'app-feed-placed',
  template: '<p>Orders placed: {{ feed.placed() }}</p>',
})
export class FeedPlaced {
  protected readonly feed = inject(OrdersFeed);
}

@Component({
  selector: 'app-feed-paid',
  template: '<p>Orders paid: {{ feed.paid() }}</p>',
})
export class FeedPaid {
  protected readonly feed = inject(OrdersFeed);
}

@Component({
  selector: 'app-orders-page',
  imports: [FeedLatest, FeedPaid, FeedPlaced],
  providers: [OrdersFeed],
  template: '<app-feed-latest /><app-feed-placed /><app-feed-paid />',
})
export class OrdersPage {
  constructor() {
    inject(OrdersFeed).listen();
  }
}
