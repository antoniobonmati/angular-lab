import { ChangeDetectorRef, Component, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Names } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-give-every-event-a-name',
  imports: [BuildIt, CodeSample, Experiment, InDepth, RouterLink, Names],
  templateUrl: './give-every-event-a-name.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class GiveEveryEventAName {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly names = viewChild.required(Names);

  /** The switch: whether the page also listens for the named events. */
  protected readonly named = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number; named: boolean } | null>(null);
  /** A new round draws a new demo. */
  protected readonly round = signal(0);

  protected setNamed(named: boolean): void {
    this.named.set(named);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Runs the demo, and answers with the number of events the page really heard. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.result.set(null);
    this.view.detectChanges();
    const count = await this.names().run();
    if (count === null || this.round() !== round) return;
    this.result.set({ guess, count, named: this.named() });
  }

  protected readonly streamCode = `data: {"order":1}

event: order-paid
data: {"order":2}

event: order-shipped
data: {"order":3}`;

  protected readonly onmessageCode = `const source = new EventSource('/orders/stream');
source.onmessage = (event) => {
  // hears events with no event: field, and "event: message"
};`;

  protected readonly byNameCode = `source.addEventListener('order-paid', (event) => {
  // hears exactly the events named order-paid
});`;

  // The "Now build it" solution: the source of typed-orders.ts. build-it.spec.ts runs that file
  // and checks that this is the same code.
  protected readonly typedCode = `type OrderEvent =
  | { name: 'order-placed'; order: number }
  | { name: 'order-paid'; order: number }
  | { name: 'order-shipped'; order: number };

@Component({
  selector: 'app-typed-orders',
  template: \`
    @for (line of lines(); track $index) {
      <p>{{ line }}</p>
    }
  \`,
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
      this.lines.update((lines) => [...lines, \`Order \${heard.order} \${what}\`]);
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
}`;
}
