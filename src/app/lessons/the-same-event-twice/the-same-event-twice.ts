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
import { Payments, wire } from './demo';
import { InDepth } from './in-depth';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Three orders, with the ids the practice server gives them.
const events = [
  { id: 1, type: 'order-placed', order: 1 },
  { id: 2, type: 'order-paid', order: 1 },
  { id: 3, type: 'order-placed', order: 2 },
  { id: 4, type: 'order-paid', order: 2 },
  { id: 5, type: 'order-placed', order: 3 },
  { id: 6, type: 'order-paid', order: 3 },
] as const;

@Component({
  selector: 'app-the-same-event-twice',
  imports: [BuildIt, CodeSample, Experiment, InDepth, Payments, RouterLink],
  templateUrl: './the-same-event-twice.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class TheSameEventTwice {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly payments = viewChild.required(Payments);
  private server?: DemoEventServer;
  private destroyed = false;

  protected readonly dedupe = signal(false);
  protected readonly running = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{
    guess: number;
    heard: number;
    counted: number;
    dedupe: boolean;
  } | null>(null);
  /** A new round draws a new desk, at zero. */
  protected readonly round = signal(0);

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.server?.close();
    });
  }

  protected setDedupe(dedupe: boolean): void {
    this.server?.close();
    this.server = undefined;
    this.dedupe.set(dedupe);
    this.running.set(false);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Pays two orders, drops the line, and pays a third while the server replays. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.running.set(true);
    this.result.set(null);
    this.view.detectChanges();
    const payments = this.payments();
    const dropped = () => this.destroyed || this.round() !== round;
    let sent = 4;
    const server = new DemoEventServer(({ lastEventId, send }) => {
      if (lastEventId === '') return; // a fresh page hears the events as they happen
      // This server cannot be sure what the page received, so it sends its last event again.
      const start = Number(lastEventId) - 1;
      for (const event of events.slice(start, sent)) send(wire(event));
    });
    this.server = server;
    payments.start(() => server.connect('/orders/stream'));
    for (const event of events.slice(0, 4)) {
      await pause(300);
      if (dropped()) return;
      server.send(wire(event));
    }
    sent = 6;
    server.drop(); // the line goes down
    await pause(1400); // the page connects again after a second
    if (dropped()) return;
    await pause(300);
    if (dropped()) return;
    this.result.set({
      guess,
      heard: payments.heard().length,
      counted: payments.counted(),
      dedupe: this.dedupe(),
    });
  }

  protected readonly withoutCode = `events.addEventListener('order-paid', (event) => {
  const { order } = JSON.parse(event.data) as { order: number };
  this.counted.update((counted) => counted + 1);
});`;

  // The "Now build it" solution: the source of paid-count.ts. build-it.spec.ts runs that file
  // and checks that this is the same code.
  protected readonly paidCountCode = `@Service({ autoProvided: false })
export class PaidCount {
  readonly counted = signal(0);
  private lastSeen = 0;
  private last?: { lastEventId: string };
  private source?: EventSource;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.source?.close());
  }

  /** Counts each event once. Every event needs an id: a number that only grows. */
  hear(event: { lastEventId: string }): void {
    this.last = event;
    if (Number(event.lastEventId) <= this.lastSeen) return;
    this.lastSeen = Number(event.lastEventId);
    this.counted.update((counted) => counted + 1);
  }

  /** server.mjs does not repeat an event by itself: this hands the last one in again. */
  hearAgain(): void {
    if (this.last) this.hear(this.last);
  }

  listen(): void {
    this.source = new EventSource('http://localhost:4300/orders/stream');
    this.source.addEventListener('order-paid', (event: MessageEvent<string>) => this.hear(event));
  }
}

@Component({
  selector: 'app-paid-orders',
  providers: [PaidCount],
  template: \`
    <p>Paid orders: {{ paid.counted() }}</p>
    <button type="button" (click)="paid.hearAgain()">Hear the last one again</button>
  \`,
})
export class PaidOrders {
  protected readonly paid = inject(PaidCount);

  constructor() {
    this.paid.listen();
  }
}`;
}
