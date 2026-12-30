import {
  ChangeDetectorRef,
  Component,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { streamChunks, Wire } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-what-an-event-looks-like',
  imports: [BuildIt, CodeSample, Experiment, InDepth, RouterLink, Wire],
  templateUrl: './what-an-event-looks-like.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class WhatAnEventLooksLike {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly wire = viewChild.required(Wire);

  /** The switch: whether the server adds the missing blank line. */
  protected readonly complete = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number; complete: boolean } | null>(
    null,
  );
  /** A new round draws a new demo. */
  protected readonly round = signal(0);

  protected setComplete(complete: boolean): void {
    this.complete.set(complete);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Runs the demo, and answers with the number of events it really heard. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.result.set(null);
    this.view.detectChanges();
    const count = await this.wire().run();
    if (count === null || this.round() !== round) return;
    this.result.set({ guess, count, complete: this.complete() });
  }

  protected readonly streamCode = computed(() => streamChunks(this.complete()).join(''));
  /** With the switch on, the mark moves to the event that now has its blank line. */
  protected readonly streamMark = computed(() =>
    this.complete() ? 'data: {"order":2}\n\n' : ': still here',
  );

  protected readonly listenCode = `const source = new EventSource('/orders/stream');
source.onmessage = (event) => {
  // event.data is the value after "data:", here '{"order":1}'
};`;

  // The "Now build it" solution: the source of orders.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly orderCode = `@Component({
  selector: 'app-orders',
  template: \`
    @for (line of lines(); track $index) {
      <p>{{ line }}</p>
    }
  \`,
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
        this.lines.update((lines) => [...lines, \`Order \${order} \${what}\`]);
      }
    }
  }
}`;
}
