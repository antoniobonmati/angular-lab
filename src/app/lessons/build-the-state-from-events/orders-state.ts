import { Component, DestroyRef, Service, computed, inject, signal } from '@angular/core';

export type OrderEventType = 'order-placed' | 'order-paid' | 'order-shipped';

export interface OrderEvent {
  readonly type: OrderEventType;
  readonly order: number;
}

export interface ShopState {
  readonly placed: number;
  readonly paid: number;
  readonly shipped: number;
  /** The orders this page saw placed. Others were under way before it opened. */
  readonly seen: readonly number[];
}

export const emptyShop: ShopState = { placed: 0, paid: 0, shipped: 0, seen: [] };

/** One event and one state in, the next state out. It changes nothing else. */
export const reduce = (state: ShopState, { type, order }: OrderEvent): ShopState => {
  if (type === 'order-placed') {
    return { ...state, placed: state.placed + 1, seen: [...state.seen, order] };
  }
  // A page that joins late did not hear these orders placed: it does not count them.
  if (!state.seen.includes(order)) return state;
  return type === 'order-paid'
    ? { ...state, paid: state.paid + 1 }
    : { ...state, shipped: state.shipped + 1 };
};

@Service({ autoProvided: false })
export class OrdersState {
  readonly state = signal(emptyShop);
  readonly onTheirWay = computed(() => this.state().placed - this.state().shipped);
  private source?: EventSource;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.source?.close());
  }

  listen(): void {
    this.source = new EventSource('http://localhost:4300/orders/stream');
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
  template: `
    <p>Placed: {{ orders.state().placed }}</p>
    <p>Paid: {{ orders.state().paid }}</p>
    <p>Shipped: {{ orders.state().shipped }}</p>
    <p>On their way: {{ orders.onTheirWay() }}</p>
  `,
})
export class ShopPage {
  protected readonly orders = inject(OrdersState);

  constructor() {
    this.orders.listen();
  }
}
