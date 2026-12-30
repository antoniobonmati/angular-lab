import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  computed,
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
import { Readers } from './demo';
import { InDepth } from './in-depth';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The text the practice server sends for one event, in the shape of server.mjs.
const wire = (event: { id: number; type: string; order: number }): string =>
  `id: ${event.id}\nevent: ${event.type}\ndata: ${JSON.stringify({ order: event.order })}\n\n`;

const events = [
  { id: 1, type: 'order-placed', order: 1 },
  { id: 2, type: 'order-paid', order: 1 },
  { id: 3, type: 'order-placed', order: 2 },
  { id: 4, type: 'order-paid', order: 2 },
] as const;

@Component({
  selector: 'app-one-connection-many-readers',
  imports: [BuildIt, CodeSample, Experiment, InDepth, Readers, RouterLink],
  templateUrl: './one-connection-many-readers.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class OneConnectionManyReaders {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly readers = viewChild.required(Readers);
  private server?: DemoEventServer;
  /** Set while a demo is live, so the note under it can read what the server counted. */
  private readonly live = signal<DemoEventServer | null>(null);
  private destroyed = false;

  protected readonly shared = signal(false);
  protected readonly running = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; requests: number; shared: boolean } | null>(
    null,
  );
  /** A new round draws new readers, with no connection yet. */
  protected readonly round = signal(0);

  /** What the demo server really received. */
  protected readonly requests = computed(() => this.live()?.requests() ?? 0);
  protected readonly open = computed(() => this.live()?.open() ?? 0);

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.server?.close();
    });
  }

  protected setShared(shared: boolean): void {
    this.server?.close();
    this.server = undefined;
    this.live.set(null);
    this.shared.set(shared);
    this.running.set(false);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Starts the readers, and plays the events of two orders. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.running.set(true);
    this.result.set(null);
    this.view.detectChanges();
    const readers = this.readers();
    const dropped = () => this.destroyed || this.round() !== round;
    const server = new DemoEventServer();
    this.server = server;
    this.live.set(server);
    readers.start(() => server.connect('/orders/stream'));
    for (const event of events) {
      await pause(500);
      if (dropped()) return;
      server.send(wire(event));
    }
    await pause(300);
    if (dropped()) return;
    this.result.set({ guess, requests: server.requests(), shared: this.shared() });
  }

  protected readonly ownCode = `@Component({
  selector: 'app-reader',
  template: '<p>{{ last() }}</p>',
})
export class Reader {
  protected readonly last = signal('no events yet');
  private source?: EventSource;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.source?.close());
  }

  /** Each reader opens its own connection. */
  listen(): void {
    this.source = new EventSource('http://localhost:4300/orders/stream');
    const hear = (event: MessageEvent<string>) => this.last.set(event.data);
    this.source.addEventListener('order-placed', hear);
    this.source.addEventListener('order-paid', hear);
  }
}`;

  protected readonly feedCode = `@Service({ autoProvided: false })
export class OrdersFeed {
  readonly last = signal('no events yet');
  private source?: EventSource;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.source?.close());
  }

  /** Opens the one connection. Calling it again would open another. */
  connect(): void {
    this.source = new EventSource('http://localhost:4300/orders/stream');
    const hear = (event: MessageEvent<string>) => this.last.set(event.data);
    this.source.addEventListener('order-placed', hear);
    this.source.addEventListener('order-paid', hear);
  }
}`;

  // The "Now build it" solution: the source of orders-feed.ts. build-it.spec.ts runs that file
  // and checks that this is the same code.
  protected readonly ordersFeedCode = `export type OrderEventType = 'order-placed' | 'order-paid' | 'order-shipped';

export const describe = (type: OrderEventType, order: number): string => {
  if (type === 'order-placed') return \`Order \${order} was placed\`;
  if (type === 'order-paid') return \`Order \${order} was paid\`;
  return \`Order \${order} was shipped\`;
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
}`;
}
