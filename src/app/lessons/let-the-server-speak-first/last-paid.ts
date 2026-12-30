// The resource sample of "Let the server speak first", shown in "In depth".
import { Component, resource, signal } from '@angular/core';

@Component({
  selector: 'app-last-paid',
  template: '<p>Last paid order: {{ paid.value() ?? "none yet" }}</p>',
})
export class LastPaid {
  readonly paid = resource({
    stream: ({ abortSignal }) => {
      const source = new EventSource('http://localhost:4300/orders/stream');
      // The resource aborts this signal when the component goes away.
      abortSignal.addEventListener('abort', () => source.close());
      const last = signal<{ value: number | null }>({ value: null });
      source.addEventListener('order-paid', (event) => {
        const { order } = JSON.parse(event.data) as { order: number };
        last.set({ value: order });
      });
      return last;
    },
  });
}
