// The demo: the same five updates, brought two ways. Both are measured as they run.
import { HttpClient } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { DemoEventServer } from '../../demo-api/demo-event-source';

export interface Update {
  readonly type: string;
  readonly order: number;
}

/** The five updates, and when they happen, in the demo's four seconds. */
export const UPDATES: readonly (Update & { readonly at: number })[] = [
  { at: 500, type: 'order-placed', order: 1 },
  { at: 1100, type: 'order-paid', order: 1 },
  { at: 1700, type: 'order-shipped', order: 1 },
  { at: 2300, type: 'order-placed', order: 2 },
  { at: 2900, type: 'order-paid', order: 2 },
];

const seconds = (at: number) => `${(at / 1000).toFixed(1)} s`;

interface Ask {
  readonly at: number;
  readonly got: readonly Update[];
}

/** The page that asks. Each ask is a request for the updates it does not have yet. */
@Component({
  selector: 'app-asked-updates',
  template: `
    <ol aria-label="The asks, in order">
      @for (ask of asks(); track ask.at) {
        <li>{{ seconds(ask.at) }} asked: {{ text(ask) }}</li>
      }
    </ol>
    <p class="total">{{ asks().length }} asks, {{ brought() }} brought an update.</p>
  `,
  styleUrl: './demo.css',
})
export class AskedUpdates {
  private readonly asks = signal<readonly Ask[]>([]);
  private readonly started = Date.now();

  /** What the run measured. */
  readonly brought = computed(() => this.asks().filter((ask) => ask.got.length > 0).length);
  /** When the first update reached the page, in milliseconds. */
  readonly firstShown = computed(() => this.asks().find((ask) => ask.got.length > 0)?.at ?? 0);

  protected readonly seconds = seconds;
  protected readonly text = (ask: Ask) =>
    ask.got.map(({ type, order }) => `${type}, order ${order}`).join(', ') || 'nothing new';

  ask(http: HttpClient): void {
    const at = Date.now() - this.started;
    const have = this.asks().reduce((count, ask) => count + ask.got.length, 0);
    http
      .get<readonly Update[]>(`/api/orders?after=${have}`)
      .subscribe((got) => this.asks.update((all) => [...all, { at, got }]));
  }
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** The page that listens. It opens one connection and hears every update on it. */
@Component({
  selector: 'app-pushed-updates',
  template: `
    <ol aria-label="The updates, in order">
      @for (heard of heard(); track heard) {
        <li>{{ heard }}</li>
      }
    </ol>
    <p class="requests">{{ total() }}</p>
  `,
  styleUrl: './demo.css',
})
export class PushedUpdates {
  protected readonly heard = signal<readonly string[]>([]);
  private readonly server = signal<DemoEventServer | undefined>(undefined);
  private source?: EventSource;

  protected readonly total = computed(() => {
    const server = this.server();
    if (!server) return '';
    return `${plural(server.requests(), 'request')}, ${plural(this.heard().length, 'update')}`;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.source?.close());
  }

  /** Opens the one connection this page makes. */
  listen(server: DemoEventServer): void {
    this.server.set(server);
    this.source = server.connect('/api/orders');
    for (const type of ['order-placed', 'order-paid', 'order-shipped']) {
      this.source.addEventListener(type, (event) => {
        const { order } = JSON.parse((event as MessageEvent<string>).data) as Update;
        this.heard.update((all) => [...all, `${type}: order ${order}`]);
      });
    }
  }
}
