// The demo: a server whose letter changes on its own, three times, and the page that asks it.
import { HttpClient } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';

/** The server's value over the four seconds of the demo. */
export class SensorServer {
  private readonly timers: ReturnType<typeof setTimeout>[] = [];
  private started = 0;

  readonly value = signal('A');
  /** When each letter really arrived, in milliseconds from the start. */
  readonly happened = new Map<string, number>();

  /** Starts the changes: B at 800 ms, C at 1600 ms, D at 2400 ms. */
  start(): void {
    this.started = Date.now();
    for (const [at, value] of [
      [800, 'B'],
      [1600, 'C'],
      [2400, 'D'],
    ] as const) {
      this.timers.push(
        setTimeout(() => {
          this.happened.set(value, Date.now() - this.started);
          this.value.set(value);
        }, at),
      );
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

export const seconds = (at: number) => (at / 1000).toFixed(1);

/** What the demo's page shows: the letter it last got, and every ask it made. */
@Component({
  selector: 'app-requests',
  template: `
    @if (server(); as s) {
      <p class="holds">The server holds {{ s.value() }}.</p>
      <ol aria-label="The asks, in order">
        @for (ask of asks(); track ask.at) {
          <li>
            {{ seconds(ask.at) }} s asked: got {{ ask.got }} ({{
              ask.changed ? 'change' : 'no change'
            }})
          </li>
        }
      </ol>
      <p class="total">{{ asks().length }} asks, {{ changes().length }} brought a change.</p>
    }
  `,
  styleUrl: './demo.css',
})
export class Requests {
  private readonly server = signal<SensorServer | undefined>(undefined);
  protected readonly asks = signal<readonly Ask[]>([]);
  private started = 0;

  /** What the run measured: the asks that brought another letter. */
  readonly changes = computed(() => this.asks().filter((ask) => ask.changed));
  /** When each ask was made, in seconds. */
  readonly times = computed(() =>
    this.asks()
      .map((ask) => seconds(ask.at))
      .join(', '),
  );

  protected readonly seconds = seconds;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.server()?.stop());
  }

  /** The page starts with A on screen. */
  start(server: SensorServer): void {
    this.started = Date.now();
    this.server.set(server);
  }

  /** One ask: a request for the letter the server holds right now. */
  ask(http: HttpClient): void {
    const at = Date.now() - this.started;
    http.get<string>('/api/letter').subscribe((got) => {
      const before = this.asks().at(-1)?.got ?? 'A';
      this.asks.update((all) => [...all, { at, got, changed: got !== before }]);
    });
  }
}
