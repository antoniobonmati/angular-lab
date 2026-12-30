import { Component, DestroyRef, inject, signal } from '@angular/core';

@Component({
  selector: 'app-orders',
  template: `
    @for (line of lines(); track $index) {
      <p>{{ line }}</p>
    }
  `,
})
export class Orders {
  protected readonly lines = signal<string[]>([]);

  constructor() {
    const source = new EventSource('http://localhost:4300/orders/stream');
    for (const name of ['order-placed', 'order-paid', 'order-shipped']) {
      source.addEventListener(name, (event) => this.add(event));
    }
    inject(DestroyRef).onDestroy(() => source.close());
  }

  // The server's text is not typed: check it before trusting it.
  private add(event: MessageEvent<string>): void {
    let parsed: unknown;
    try {
      parsed = JSON.parse(event.data);
    } catch {
      return; // the text was not JSON
    }
    if (typeof parsed === 'object' && parsed !== null && 'order' in parsed) {
      const { order } = parsed as { order: unknown };
      if (typeof order === 'number') {
        const what = event.type.replace('order-', '');
        this.lines.update((lines) => [...lines, `Order ${order} ${what}`]);
      }
    }
  }
}
