// The checkout page of the small orders world. One payment handler, three parts that react.
import { Component, computed, inject, input, Service, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';

export type OrderEventType = 'order-placed' | 'order-paid' | 'order-shipped';

export interface OrderEvent {
  readonly type: OrderEventType;
  readonly order: number;
}

export const describe = (type: OrderEventType, order: number): string => {
  if (type === 'order-placed') return `Order ${order} was placed`;
  if (type === 'order-paid') return `Order ${order} was paid`;
  return `Order ${order} was shipped`;
};

/** The events of the page, in a service, typed like the ones the server sends. */
@Service({ autoProvided: false })
export class CheckoutEvents {
  /** Every event that happened. A Subject keeps nothing for who arrives late. */
  readonly order = new Subject<OrderEvent>();
}

@Service({ autoProvided: false })
export class OrderStatus {
  readonly paid = signal(false);
  /** True when the sender called this part directly, instead of publishing the event. */
  readonly toldDirectly = signal(false);

  constructor() {
    inject(CheckoutEvents)
      .order.pipe(takeUntilDestroyed())
      .subscribe(({ type }) => {
        if (type === 'order-paid') this.paid.set(true);
      });
  }

  markPaid(): void {
    this.toldDirectly.set(true);
    this.paid.set(true);
  }
}

@Service({ autoProvided: false })
export class OrderActivity {
  readonly lines = signal<string[]>([]);
  readonly toldDirectly = signal(false);

  constructor() {
    inject(CheckoutEvents)
      .order.pipe(takeUntilDestroyed())
      .subscribe(({ type, order }) =>
        this.lines.update((lines) => [...lines, describe(type, order)]),
      );
  }

  note(type: OrderEventType, order: number): void {
    this.toldDirectly.set(true);
    this.lines.update((lines) => [...lines, describe(type, order)]);
  }
}

@Service({ autoProvided: false })
export class PaidTotal {
  readonly paid = signal(0);
  readonly toldDirectly = signal(false);

  constructor() {
    inject(CheckoutEvents)
      .order.pipe(takeUntilDestroyed())
      .subscribe(({ type }) => {
        if (type === 'order-paid') this.paid.update((paid) => paid + 1);
      });
  }

  add(): void {
    this.toldDirectly.set(true);
    this.paid.update((paid) => paid + 1);
  }
}

@Component({
  selector: 'app-checkout',
  providers: [CheckoutEvents, OrderStatus, OrderActivity, PaidTotal],
  template: `
    <p>Status: {{ status.paid() ? 'Paid' : 'Waiting for payment' }}</p>
    <ul>
      @for (line of activity.lines(); track line) {
        <li>{{ line }}</li>
      }
    </ul>
    <p>Paid orders: {{ total.paid() }}</p>
  `,
})
export class Checkout {
  readonly byEvents = input.required<boolean>();

  private readonly events = inject(CheckoutEvents);
  private readonly status = inject(OrderStatus);
  private readonly activity = inject(OrderActivity);
  private readonly total = inject(PaidTotal);

  /** How many of the reacting parts the sender called directly. */
  readonly known = computed(
    () => [this.status, this.activity, this.total].filter((part) => part.toldDirectly()).length,
  );

  start(open: () => EventSource): void {
    const stream = open();
    stream.addEventListener('order-placed', this.hear);
    stream.addEventListener('order-paid', this.hear);
    stream.addEventListener('order-shipped', this.hear);
  }

  private hear = (event: MessageEvent<string>): void => {
    const { order } = JSON.parse(event.data) as { order: number };
    this.handle({ type: event.type as OrderEventType, order });
  };

  /** The payment handler: it says what happened, or calls every part itself. */
  private handle(event: OrderEvent): void {
    if (this.byEvents()) {
      this.events.order.next(event);
      return;
    }
    if (event.type === 'order-placed') this.activity.note(event.type, event.order);
    if (event.type === 'order-paid') {
      this.status.markPaid();
      this.activity.note(event.type, event.order);
      this.total.add();
    }
    if (event.type === 'order-shipped') this.activity.note(event.type, event.order);
  }
}
