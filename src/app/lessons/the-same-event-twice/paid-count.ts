import { Component, DestroyRef, Service, inject, signal } from '@angular/core';

@Service({ autoProvided: false })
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
  template: `
    <p>Paid orders: {{ paid.counted() }}</p>
    <button type="button" (click)="paid.hearAgain()">Hear the last one again</button>
  `,
})
export class PaidOrders {
  protected readonly paid = inject(PaidCount);

  constructor() {
    this.paid.listen();
  }
}
