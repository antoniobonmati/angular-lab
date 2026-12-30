import { Component, Service, inject, signal } from '@angular/core';

@Service({ autoProvided: false })
export class PaidCount {
  readonly counted = signal(0);
  private lastSeen = '';

  /** Counts a paid order once, even when the server sends it again. */
  hear(event: { lastEventId: string }): void {
    if (event.lastEventId === this.lastSeen) return;
    this.lastSeen = event.lastEventId;
    this.counted.update((counted) => counted + 1);
  }

  listen(): void {
    const events = new EventSource('/orders/stream');
    events.addEventListener('order-paid', (event: MessageEvent<string>) => {
      this.hear(event);
    });
  }
}

@Component({
  selector: 'app-paid-orders',
  providers: [PaidCount],
  template: '<p>Paid orders: {{ paid.counted() }}</p>',
})
export class PaidOrders {
  protected readonly paid = inject(PaidCount);

  constructor() {
    this.paid.listen();
  }
}
