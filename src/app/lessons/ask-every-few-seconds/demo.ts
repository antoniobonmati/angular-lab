// The demo's server: a letter that changes on its own, three times, while the page asks.
import { Component, computed, signal } from '@angular/core';

/** The server's value over the four seconds of the demo. */
export class SensorServer {
  private readonly timers: ReturnType<typeof setTimeout>[] = [];

  readonly value = signal('A');

  /** Starts the changes: B at 800 ms, C at 1600 ms, D at 2400 ms. */
  start(): void {
    for (const [at, value] of [
      [800, 'B'],
      [1600, 'C'],
      [2400, 'D'],
    ] as const) {
      this.timers.push(setTimeout(() => this.value.set(value), at));
    }
  }

  /** Stops the changes: nothing moves after this, not even a change already waiting. */
  stop(): void {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.length = 0;
  }
}

interface Ask {
  readonly at: number;
  readonly got: string;
  readonly changed: boolean;
}

/** What the demo's page shows: the letter it last got, and every ask it made. */
@Component({
  selector: 'app-requests',
  template: `
    @if (server(); as s) {
      <p class="holds">The server holds {{ s.value() }}.</p>
      <ol aria-label="The asks, in order">
        @for (ask of asks(); track ask.at) {
          <li>
            {{ at(ask.at) }} asked: got {{ ask.got }} ({{ ask.changed ? 'change' : 'no change' }})
          </li>
        }
      </ol>
      <p class="total">{{ asks().length }} asks, {{ changed() }} brought a change.</p>
    }
  `,
  styleUrl: './demo.css',
})
export class Requests {
  private readonly server = signal<SensorServer | undefined>(undefined);

  private readonly asks = signal<readonly Ask[]>([]);

  protected readonly changed = computed(() => this.asks().filter((ask) => ask.changed).length);

  protected readonly at = (at: number) => `${(at / 1000).toFixed(1)} s`;

  /** The demo page starts with A on screen, and asks every so often. */
  start(server: SensorServer): void {
    this.server.set(server);
  }

  /** One ask: the answer is whatever the server holds right now. */
  ask(at: number): void {
    if (!this.server()) return;
    const got = this.server()!.value();
    const before = this.asks().at(-1)?.got ?? 'A';
    this.asks.update((all) => [...all, { at, got, changed: got !== before }]);
  }

  /** What the run measured. */
  asksCount(): number {
    return this.asks().length;
  }

  freshValues(): string[] {
    return this.asks()
      .filter((ask) => ask.changed)
      .map((ask) => ask.got);
  }
}
