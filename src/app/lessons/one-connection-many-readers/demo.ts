// The small orders world, read in three places. Each reader either shares the feed or opens
// its own connection.
import {
  Component,
  DestroyRef,
  Service,
  computed,
  inject,
  input,
  signal,
  viewChildren,
} from '@angular/core';

export type OrderEventType = 'order-placed' | 'order-paid' | 'order-shipped';

export const describe = (type: OrderEventType, order: number): string => {
  if (type === 'order-placed') return `Order ${order} was placed`;
  if (type === 'order-paid') return `Order ${order} was paid`;
  return `Order ${order} was shipped`;
};

const names = ['order-placed', 'order-paid', 'order-shipped'] as const;

/** The live orders, in one service: one connection, however many readers there are. */
@Service({ autoProvided: false })
export class OrdersFeed {
  readonly last = signal('no events yet');
  readonly placed = signal(0);
  readonly paid = signal(0);
  private source?: EventSource;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.source?.close());
  }

  /** Opens the one connection. Calling it again would open another. */
  connect(open: () => EventSource): void {
    this.source = open();
    const hear = (event: MessageEvent<string>): void => {
      const { order } = JSON.parse(event.data) as { order: number };
      if (event.type === 'order-placed') this.placed.update((placed) => placed + 1);
      if (event.type === 'order-paid') this.paid.update((paid) => paid + 1);
      this.last.set(describe(event.type as OrderEventType, order));
    };
    for (const name of names) this.source.addEventListener(name, hear);
  }
}

@Component({
  selector: 'app-reader',
  template: '<p><b>{{ label() }}</b> {{ shown() }}</p>',
})
export class Reader {
  readonly label = input.required<string>();
  readonly kind = input.required<'last' | 'placed' | 'paid'>();
  readonly shared = input.required<boolean>();
  private readonly feed = inject(OrdersFeed);

  // What this reader heard on its own connection, when it has one.
  private readonly ownLast = signal('no events yet');
  private readonly ownPlaced = signal(0);
  private readonly ownPaid = signal(0);

  protected readonly shown = computed(() => {
    if (this.shared()) {
      if (this.kind() === 'last') return this.feed.last();
      if (this.kind() === 'placed') return `${this.feed.placed()} so far`;
      return `${this.feed.paid()} so far`;
    }
    if (this.kind() === 'last') return this.ownLast();
    if (this.kind() === 'placed') return `${this.ownPlaced()} so far`;
    return `${this.ownPaid()} so far`;
  });

  /** A reader that shares the feed opens no connection of its own. */
  listen(open: () => EventSource): void {
    if (this.shared()) return;
    const stream = open();
    const hear = (event: MessageEvent<string>): void => {
      const { order } = JSON.parse(event.data) as { order: number };
      if (event.type === 'order-placed') this.ownPlaced.update((placed) => placed + 1);
      if (event.type === 'order-paid') this.ownPaid.update((paid) => paid + 1);
      this.ownLast.set(describe(event.type as OrderEventType, order));
    };
    for (const name of names) stream.addEventListener(name, hear);
  }
}

@Component({
  selector: 'app-readers',
  imports: [Reader],
  providers: [OrdersFeed],
  template: `
    <app-reader label="Last event" kind="last" [shared]="shared()" />
    <app-reader label="Orders placed" kind="placed" [shared]="shared()" />
    <app-reader label="Orders paid" kind="paid" [shared]="shared()" />
  `,
})
export class Readers {
  readonly shared = input.required<boolean>();
  private readonly feed = inject(OrdersFeed);
  private readonly readers = viewChildren(Reader);

  start(open: () => EventSource): void {
    if (this.shared()) this.feed.connect(open);
    for (const reader of this.readers()) reader.listen(open);
  }
}
