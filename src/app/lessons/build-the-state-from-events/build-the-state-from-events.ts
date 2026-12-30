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
import { ShopBoard } from './demo';
import { InDepth } from './in-depth';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The text the practice server sends for one event, in the shape of server.mjs.
const wire = (event: { id: number; type: string; order: number }): string =>
  `id: ${event.id}\nevent: ${event.type}\ndata: ${JSON.stringify({ order: event.order })}\n\n`;

// Three orders, each placed, paid and shipped, with the ids the practice server gives them.
const all = [
  { id: 1, type: 'order-placed', order: 1 },
  { id: 2, type: 'order-paid', order: 1 },
  { id: 3, type: 'order-shipped', order: 1 },
  { id: 4, type: 'order-placed', order: 2 },
  { id: 5, type: 'order-paid', order: 2 },
  { id: 6, type: 'order-shipped', order: 2 },
  { id: 7, type: 'order-placed', order: 3 },
  { id: 8, type: 'order-paid', order: 3 },
  { id: 9, type: 'order-shipped', order: 3 },
] as const;

const sent = (leftOut: boolean) => (leftOut ? all.filter((event) => event.id !== 6) : all);

@Component({
  selector: 'app-build-the-state-from-events',
  imports: [BuildIt, CodeSample, Experiment, InDepth, RouterLink, ShopBoard],
  templateUrl: './build-the-state-from-events.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class BuildTheStateFromEvents {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly board = viewChild.required(ShopBoard);
  private server?: DemoEventServer;
  private destroyed = false;

  protected readonly leftOut = signal(false);
  protected readonly running = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; shipped: number; leftOut: boolean } | null>(
    null,
  );
  /** A new round draws a new board, at zero. */
  protected readonly round = signal(0);

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.server?.close();
    });
  }

  protected setLeftOut(leftOut: boolean): void {
    this.server?.close();
    this.server = undefined;
    this.leftOut.set(leftOut);
    this.running.set(false);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Plays the events of three orders, and the board reduces every one of them. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.running.set(true);
    this.result.set(null);
    this.view.detectChanges();
    const board = this.board();
    const dropped = () => this.destroyed || this.round() !== round;
    const server = new DemoEventServer();
    this.server = server;
    board.start(() => server.connect('/orders/stream'));
    for (const event of sent(this.leftOut())) {
      await pause(280);
      if (dropped()) return;
      server.send(wire(event));
    }
    await pause(300);
    if (dropped()) return;
    this.result.set({ guess, shipped: board.state().shipped, leftOut: this.leftOut() });
  }

  protected readonly reduceCode = `export const reduce = (state: ShopState, event: OrderEvent): ShopState => {
  switch (event.type) {
    case 'order-placed': return { ...state, placed: state.placed + 1 };
    case 'order-paid': return { ...state, paid: state.paid + 1 };
    case 'order-shipped': return { ...state, shipped: state.shipped + 1 };
  }
};`;

  protected readonly listenCode = `const hear = (event: MessageEvent<string>): void => {
  const { order } = JSON.parse(event.data) as { order: number };
  const orderEvent = { type: event.type as OrderEventType, order };
  // The listener reduces: the signal holds the state, not the events.
  this.state.update((state) => reduce(state, orderEvent));
};
for (const name of ['order-placed', 'order-paid', 'order-shipped']) {
  stream.addEventListener(name, hear);
}`;

  // The "Now build it" solution: the source of orders-state.ts. build-it.spec.ts runs that file
  // and checks that this is the same code.
  protected readonly ordersStateCode = `@Service({ autoProvided: false })
export class OrdersState {
  readonly state = signal(emptyShop);
  readonly onTheirWay = computed(() => this.state().placed - this.state().shipped);
  private source?: EventSource;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.source?.close());
  }

  listen(): void {
    this.source = new EventSource('/orders/stream');
    const hear = (event: MessageEvent<string>): void => {
      const { order } = JSON.parse(event.data) as { order: number };
      this.state.update((state) => reduce(state, { type: event.type as OrderEventType, order }));
    };
    for (const name of ['order-placed', 'order-paid', 'order-shipped']) {
      this.source.addEventListener(name, hear);
    }
  }
}

@Component({
  selector: 'app-shop-page',
  providers: [OrdersState],
  template: \`
    <p>Placed: {{ orders.state().placed }}</p>
    <p>Paid: {{ orders.state().paid }}</p>
    <p>Shipped: {{ orders.state().shipped }}</p>
    <p>On their way: {{ orders.onTheirWay() }}</p>
  \`,
})
export class ShopPage {
  protected readonly orders = inject(OrdersState);

  constructor() {
    this.orders.listen();
  }
}`;
}
