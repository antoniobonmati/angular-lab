import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { DemoEventServer } from '../../demo-api/demo-event-source';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The demo: a visitor opens and leaves a page three times. Each visit opens one connection, and
 * only a page that closes it on the way out ends it. The leaks are the point, and they end when
 * this demo is destroyed.
 */
@Component({
  selector: 'app-event-visits',
  template: `
    <p class="open">Connections open: {{ open() }}</p>
    <ul>
      @for (line of log(); track line) {
        <li>{{ line }}</li>
      }
    </ul>
  `,
  styleUrl: './demo.css',
})
export class Visits {
  /** Whether the page closes its connection when it is destroyed. */
  readonly closes = input(false);

  protected readonly log = signal<string[]>([]);
  private readonly connected = signal<DemoEventServer | null>(null);
  protected readonly open = computed(() => this.connected()?.open() ?? 0);

  private dropped = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.dropped = true;
      this.connected()?.close();
      this.connected.set(null);
    });
  }

  /** Shows and leaves three pages, and answers with how many connections are still open. */
  async run(): Promise<number | null> {
    const server = new DemoEventServer();
    this.connected.set(server);
    for (let visit = 1; visit <= 3; visit++) {
      const source = server.connect('/orders/stream');
      this.log.update((log) => [...log, `Visit ${visit}: the page opens, a connection opens`]);
      await pause(900);
      if (this.dropped) return null;
      if (this.closes()) {
        source.close();
        this.log.update((log) => [...log, `Visit ${visit}: the page leaves, and closes it`]);
      } else {
        this.log.update((log) => [
          ...log,
          `Visit ${visit}: the page leaves, and nothing closes it`,
        ]);
      }
      await pause(200);
      if (this.dropped) return null;
    }
    await pause(200);
    if (this.dropped) return null;
    return server.open();
  }
}
