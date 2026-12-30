import { Component, DestroyRef, inject, signal } from '@angular/core';

type OrderEvent =
  | { name: 'order-placed'; order: number }
  | { name: 'order-paid'; order: number }
  | { name: 'order-shipped'; order: number };

@Component({
  selector: 'app-typed-orders',
  template: `
    @for (line of lines(); track $index) {
      <p>{{ line }}</p>
    }
  `,
})
export class TypedOrders {
  protected readonly lines = signal<string[]>([]);

  constructor() {
    const source = new EventSource('http://localhost:4300/orders/stream');
    for (const name of ['order-placed', 'order-paid', 'order-shipped'] as const) {
      source.addEventListener(name, (event) => this.add(event));
    }
    inject(DestroyRef).onDestroy(() => source.close());
  }

  private add(event: MessageEvent<string>): void {
    const heard = this.read(event);
    if (heard) {
      const what = heard.name.replace('order-', '');
      this.lines.update((lines) => [...lines, `Order ${heard.order} ${what}`]);
    }
  }

  // The server's text is not typed, so check it before calling it an OrderEvent.
  private read(event: MessageEvent<string>): OrderEvent | null {
    let parsed: unknown;
    try {
      parsed = JSON.parse(event.data);
    } catch {
      return null; // the text was not JSON
    }
    if (typeof parsed === 'object' && parsed !== null && 'order' in parsed) {
      const { order } = parsed as { order: unknown };
      if (typeof order === 'number') {
        switch (event.type) {
          case 'order-placed':
            return { name: 'order-placed', order };
          case 'order-paid':
            return { name: 'order-paid', order };
          case 'order-shipped':
            return { name: 'order-shipped', order };
        }
      }
    }
    return null;
  }
}
