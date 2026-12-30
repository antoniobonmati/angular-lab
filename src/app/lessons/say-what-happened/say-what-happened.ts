import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Checkout } from './demo';
import { InDepth } from './in-depth';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The text the practice server sends for one event, in the shape of server.mjs.
const wire = (event: { id: number; type: string; order: number }): string =>
  `id: ${event.id}\nevent: ${event.type}\ndata: ${JSON.stringify({ order: event.order })}\n\n`;

// One visit to the checkout, in the order the practice server sends the events.
const events = [
  { id: 1, type: 'order-placed', order: 1 },
  { id: 2, type: 'order-paid', order: 1 },
  { id: 3, type: 'order-shipped', order: 1 },
  { id: 4, type: 'order-placed', order: 2 },
  { id: 5, type: 'order-paid', order: 2 },
] as const;

@Component({
  selector: 'app-say-what-happened',
  imports: [BuildIt, Checkout, CodeSample, Experiment, InDepth, RouterLink],
  templateUrl: './say-what-happened.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class SayWhatHappened {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly checkout = viewChild.required(Checkout);
  private server?: DemoEventServer;
  private destroyed = false;

  protected readonly byEvents = signal(true);
  protected readonly running = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; known: number; byEvents: boolean } | null>(
    null,
  );
  /** A new round draws a new checkout, with nothing in it. */
  protected readonly round = signal(0);

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.server?.close();
    });
  }

  protected setByEvents(byEvents: boolean): void {
    this.server?.close();
    this.server = undefined;
    this.byEvents.set(byEvents);
    this.running.set(false);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Plays the events of one visit to the checkout, and the payment handler reacts. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.running.set(true);
    this.result.set(null);
    this.view.detectChanges();
    const checkout = this.checkout();
    const dropped = () => this.destroyed || this.round() !== round;
    const server = new DemoEventServer();
    this.server = server;
    checkout.start(() => server.connect('/orders/stream'));
    for (const event of events) {
      await pause(500);
      if (dropped()) return;
      server.send(wire(event));
    }
    await pause(300);
    if (dropped()) return;
    this.result.set({ guess, known: checkout.known(), byEvents: this.byEvents() });
  }

  protected readonly eventsCode = `@Service({ autoProvided: false })
export class CheckoutEvents {
  readonly order = new Subject<OrderEvent>();
}`;

  protected readonly sayCode = `private handle(event: OrderEvent): void {
  // Says what happened. The parts react on their own.
  this.events.order.next(event);
}`;

  protected readonly callCode = `private handle(event: OrderEvent): void {
  // Calls each part by name. The sender knows them all.
  if (event.type === 'order-placed') this.activity.note(event.type, event.order);
  if (event.type === 'order-paid') {
    this.status.markPaid();
    this.activity.note(event.type, event.order);
    this.total.add();
  }
  if (event.type === 'order-shipped') this.activity.note(event.type, event.order);
}`;

  // The "Now build it" solution: the source of paid-orders.ts. build-it.spec.ts runs that file
  // and checks that this is the same code.
  protected readonly paidOrdersCode = `@Service({ autoProvided: false })
export class PaidOrders {
  /** Says what happened, in the past tense. It keeps nothing for who arrives late. */
  readonly paid = new Subject<number>();
  private source?: EventSource;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.source?.close());
  }

  listen(): void {
    this.source = new EventSource('http://localhost:4300/orders/stream');
    this.source.addEventListener('order-paid', (event: MessageEvent<string>) => {
      const { order } = JSON.parse(event.data) as { order: number };
      this.paid.next(order);
    });
  }
}

@Component({
  selector: 'app-paid-status',
  template: '<p>Status: {{ order() ? "order " + order() + " was paid" : "waiting" }}</p>',
})
export class PaidStatus {
  protected readonly order = signal(0);

  constructor() {
    inject(PaidOrders)
      .paid.pipe(takeUntilDestroyed())
      .subscribe((order) => this.order.set(order));
  }
}

@Component({
  selector: 'app-paid-count',
  template: '<p>Paid orders: {{ count() }}{{ last() ? ", the last was order " + last() : "" }}</p>',
})
export class PaidCount {
  protected readonly count = signal(0);
  protected readonly last = signal(0);

  constructor() {
    inject(PaidOrders)
      .paid.pipe(takeUntilDestroyed())
      .subscribe((order) => {
        this.count.update((count) => count + 1);
        this.last.set(order);
      });
  }
}

@Component({
  selector: 'app-checkout-page',
  imports: [PaidCount, PaidStatus],
  providers: [PaidOrders],
  template: '<app-paid-status /><app-paid-count />',
})
export class CheckoutPage {
  constructor() {
    inject(PaidOrders).listen();
  }
}`;
}
