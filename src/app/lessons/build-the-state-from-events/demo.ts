// The shop board of the small orders world: one state, built from the events alone.
import { Component, signal } from '@angular/core';

export type OrderEventType = 'order-placed' | 'order-paid' | 'order-shipped';

export interface OrderEvent {
  readonly type: OrderEventType;
  readonly order: number;
}

export type ShopState = Readonly<Record<'placed' | 'paid' | 'shipped', number>>;

export const emptyShop: ShopState = { placed: 0, paid: 0, shipped: 0 };

/** One event and one state in, the next state out. It changes nothing else. */
export const reduce = (state: ShopState, event: OrderEvent): ShopState => {
  switch (event.type) {
    case 'order-placed':
      return { ...state, placed: state.placed + 1 };
    case 'order-paid':
      return { ...state, paid: state.paid + 1 };
    case 'order-shipped':
      return { ...state, shipped: state.shipped + 1 };
  }
};

export const describe = (type: OrderEventType, order: number): string => {
  if (type === 'order-placed') return `Order ${order} was placed`;
  if (type === 'order-paid') return `Order ${order} was paid`;
  return `Order ${order} was shipped`;
};

@Component({
  selector: 'app-shop-board',
  template: `
    <dl>
      <dt>Orders placed</dt>
      <dd>{{ state().placed }}</dd>
      <dt>Orders paid</dt>
      <dd>{{ state().paid }}</dd>
      <dt>Orders shipped</dt>
      <dd>{{ state().shipped }}</dd>
    </dl>
    <ul>
      @for (line of heard(); track line) {
        <li>{{ line }}</li>
      }
    </ul>
  `,
  styleUrl: './board.css',
})
export class ShopBoard {
  readonly state = signal<ShopState>(emptyShop);
  readonly heard = signal<string[]>([]);

  start(open: () => EventSource): void {
    const stream = open();
    const hear = (event: MessageEvent<string>): void => {
      const { order } = JSON.parse(event.data) as { order: number };
      const orderEvent: OrderEvent = { type: event.type as OrderEventType, order };
      // The listener reduces: the signal holds the state, not the events.
      this.state.update((state) => reduce(state, orderEvent));
      this.heard.update((heard) => [...heard, describe(orderEvent.type, orderEvent.order)]);
    };
    for (const name of ['order-placed', 'order-paid', 'order-shipped']) {
      stream.addEventListener(name, hear);
    }
  }
}
