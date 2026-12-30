import { ChangeDetectorRef, Component, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Reconnect } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-come-back-without-losing-events',
  imports: [BuildIt, CodeSample, Experiment, InDepth, RouterLink, Reconnect],
  templateUrl: './come-back-without-losing-events.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class ComeBackWithoutLosingEvents {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly reconnect = viewChild.required(Reconnect);

  /** The switch: whether the server sends ids and replays after Last-Event-ID. */
  protected readonly replay = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{
    guess: number;
    missed: number;
    arrived: number;
    replay: boolean;
  } | null>(null);
  /** A new round draws a new demo. */
  protected readonly round = signal(0);

  protected setReplay(replay: boolean): void {
    this.replay.set(replay);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Runs the demo, and answers with the number of events it really missed. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.result.set(null);
    this.view.detectChanges();
    const counted = await this.reconnect().run();
    if (counted === null || this.round() !== round) return;
    const missed = counted.total - counted.arrived;
    this.result.set({ guess, missed, arrived: counted.arrived, replay: this.replay() });
  }

  protected readonly pageCode = `source.onerror = () => {
  // CONNECTING: it is trying again. CLOSED: it gave up.
  const gaveUp = source.readyState === source.CLOSED;
  status.set(gaveUp ? 'Disconnected' : 'Reconnecting');
};
source.onopen = () => status.set('');`;

  protected readonly serverCode = `// An EventSource that connects again says what
// it saw last: send what it missed.
const last = Number(request.headers['last-event-id'] ?? history.length);
for (const event of history.slice(last)) write(response, event);`;

  // The "Now build it" solution: the source of reconnect-log.ts. build-it.spec.ts runs that file
  // and checks that this is the same code.
  protected readonly solutionCode = `@Component({
  selector: 'app-reconnect-log',
  template: \`
    @for (line of lines(); track $index) {
      <p>{{ line }}</p>
    }
  \`,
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
          \`Event \${event.lastEventId}: order \${order} \${what}\`,
        ]);
      }
    }
  }
}`;
}
