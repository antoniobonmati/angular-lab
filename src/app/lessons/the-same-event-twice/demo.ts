// The small orders world, counted at the paying desk. The server may send an event again.
import { Component, input, signal } from '@angular/core';

export type OrderEventType = 'order-placed' | 'order-paid' | 'order-shipped';

export interface OrderEvent {
  readonly id: number;
  readonly type: OrderEventType;
  readonly order: number;
}

/** The text the practice server sends for one event, in the shape of server.mjs. */
export const wire = (event: OrderEvent): string =>
  `id: ${event.id}\nevent: ${event.type}\ndata: ${JSON.stringify({ order: event.order })}\n\n`;

@Component({
  selector: 'app-payments',
  template: `
    <p>Paid orders counted: {{ counted() }}</p>
    <ul>
      @for (heard of heard(); track heard.id) {
        <li>{{ heard.line }}</li>
      }
    </ul>
  `,
})
export class Payments {
  readonly dedupe = input.required<boolean>();
  readonly counted = signal(0);
  readonly heard = signal<{ id: number; line: string }[]>([]);
  private lastSeen = 0;
  private lines = 0;

  start(open: () => EventSource): void {
    const stream = open();
    stream.addEventListener('order-paid', (event: MessageEvent<string>) => {
      const { order } = JSON.parse(event.data) as { order: number };
      const id = Number(event.lastEventId);
      const again = this.dedupe() && id <= this.lastSeen;
      this.lines++;
      this.heard.update((heard) => [
        ...heard,
        {
          id: this.lines,
          line: `Order ${order} was paid${again ? ', already counted' : ''}`,
        },
      ]);
      if (again) return;
      this.lastSeen = id;
      this.counted.update((counted) => counted + 1);
    });
  }
}
