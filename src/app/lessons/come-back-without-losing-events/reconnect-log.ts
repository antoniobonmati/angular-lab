import { Component, DestroyRef, inject, signal } from '@angular/core';

@Component({
  selector: 'app-reconnect-log',
  template: `
    @for (line of lines(); track $index) {
      <p>{{ line }}</p>
    }
  `,
})
export class ReconnectLog {
  protected readonly lines = signal<string[]>([]);

  constructor() {
    const source = new EventSource('http://localhost:4300/orders/stream');
    for (const name of ['order-placed', 'order-paid', 'order-shipped']) {
      source.addEventListener(name, (event) => this.add(event));
    }
    inject(DestroyRef).onDestroy(() => source.close());
  }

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
        this.lines.update((lines) => [
          ...lines,
          `Event ${event.lastEventId}: order ${order} ${what}`,
        ]);
      }
    }
  }
}
