// The "Now build it" solution of "Let the server speak first".
import { Component, DestroyRef, inject, signal } from '@angular/core';

@Component({
  selector: 'app-orders-live',
  template: `
    <p>Orders live from the practice server:</p>
    <ul>
      @for (line of heard(); track $index) {
        <li>{{ line }}</li>
      }
    </ul>
  `,
})
export class OrdersLive {
  readonly heard = signal<string[]>([]);

  constructor() {
    const source = new EventSource('http://localhost:4300/orders/stream');
    for (const name of ['order-placed', 'order-paid', 'order-shipped']) {
      source.addEventListener(name, (event) => this.hear(name, event));
    }
    inject(DestroyRef).onDestroy(() => source.close());
  }

  private hear(name: string, event: MessageEvent<string>): void {
    const { order } = JSON.parse(event.data) as { order: number };
    this.heard.update((all) => [...all, `${name}: order ${order}`]);
  }
}
