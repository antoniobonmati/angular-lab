// The demo: the same five updates, brought two ways. Both are measured as they run.
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { Component, computed, signal } from '@angular/core';

/** The five updates, and when they happen, in the demo's four seconds. */
export const UPDATES: readonly {
  readonly at: number;
  readonly type: string;
  readonly order: number;
}[] = [
  { at: 500, type: 'order-placed', order: 1 },
  { at: 1100, type: 'order-paid', order: 1 },
  { at: 1700, type: 'order-shipped', order: 1 },
  { at: 2300, type: 'order-placed', order: 2 },
  { at: 2900, type: 'order-paid', order: 2 },
];

interface Ask {
  readonly at: number;
  readonly got: readonly string[];
}

/** The page that asks every 0.6 seconds. */
@Component({
  selector: 'app-asked-updates',
  template: `
    <ol aria-label="The asks, in order">
      @for (ask of asks(); track ask.at) {
        <li>{{ at(ask.at) }} asked: {{ text(ask) }}</li>
      }
    </ol>
    <p class="total">{{ asks().length }} asks, {{ brought() }} brought an update.</p>
  `,
  styleUrl: './demo.css',
})
export class AskedUpdates {
  private readonly asks = signal<readonly Ask[]>([]);

  protected readonly at = (at: number) => `${(at / 1000).toFixed(1)} s`;
  protected readonly brought = computed(
    () => this.asks().filter((ask) => ask.got.length > 0).length,
  );
  protected readonly text = (ask: Ask) =>
    ask.got.length === 0 ? 'nothing new' : ask.got.join(', ');

  /** One ask: the updates that happened since the last one. */
  ask(at: number): void {
    const before = this.asks().at(-1)?.at ?? 0;
    const got = UPDATES.filter((update) => update.at > before && update.at <= at).map(
      (update) => `${update.type}, order ${update.order}`,
    );
    this.asks.update((all) => [...all, { at, got }]);
  }

  /** What the run measured. */
  broughtCount(): number {
    return this.brought();
  }
}

/** The page that listens. It opens one connection and hears every update on it. */
@Component({
  selector: 'app-pushed-updates',
  template: `
    <ol aria-label="The updates, in order">
      @for (heard of heard(); track heard) {
        <li>{{ heard }}</li>
      }
    </ol>
    <p class="requests">{{ requests() }}, {{ heard().length }} updates</p>
  `,
  styleUrl: './demo.css',
})
export class PushedUpdates {
  private readonly heard = signal<readonly string[]>([]);
  private readonly requests = signal('');

  protected readonly lines = this.heard.asReadonly();
  protected readonly shownRequests = this.requests.asReadonly();

  /** Opens the one connection this page makes. */
  listen(server: DemoEventServer): void {
    const source = server.connect('/api/orders');
    for (const type of ['order-placed', 'order-paid', 'order-shipped']) {
      source.addEventListener(type, (event) => {
        const order = (JSON.parse((event as MessageEvent<string>).data) as { order: number }).order;
        this.heard.update((all) => [...all, `${type}: order ${order}`]);
      });
    }
    this.requests.set('1 request');
  }
}
