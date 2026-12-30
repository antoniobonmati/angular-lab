import { Component, DestroyRef, Service, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';

@Service({ autoProvided: false })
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
}
