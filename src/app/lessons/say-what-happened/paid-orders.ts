import { Component, Service, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';

@Service({ autoProvided: false })
export class PaidOrders {
  /** Says what happened, in the past tense. It keeps nothing for who arrives late. */
  readonly paid = new Subject<number>();

  listen(): void {
    const events = new EventSource('/orders/stream');
    events.addEventListener('order-paid', (event: MessageEvent<string>) => {
      const { order } = JSON.parse(event.data) as { order: number };
      this.paid.next(order);
    });
  }
}

@Component({
  selector: 'app-paid-status',
  template: '<p>Status: {{ status() ? "Paid" : "Waiting" }}</p>',
})
export class PaidStatus {
  protected readonly status = signal(false);

  constructor() {
    inject(PaidOrders)
      .paid.pipe(takeUntilDestroyed())
      .subscribe(() => this.status.set(true));
  }
}

@Component({
  selector: 'app-paid-count',
  template: '<p>Paid orders: {{ count() }}</p>',
})
export class PaidCount {
  protected readonly count = signal(0);

  constructor() {
    inject(PaidOrders)
      .paid.pipe(takeUntilDestroyed())
      .subscribe(() => this.count.update((count) => count + 1));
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
}
