import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { DemoEventServer } from '../../demo-api/demo-event-source';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface Missed {
  readonly total: number;
  readonly arrived: number;
}

/**
 * The demo: the line drops, and two events happen while it is down. Only a server that keeps its
 * events can send what the page missed. Everything stops when this demo is destroyed.
 */
@Component({
  selector: 'app-event-reconnect',
  template: `
    <ul>
      @for (line of log(); track line) {
        <li>{{ line }}</li>
      }
    </ul>
  `,
  styleUrl: './demo.css',
})
export class Reconnect {
  /** Whether the server sends ids and replays what the page missed after Last-Event-ID. */
  readonly replay = input(false);

  protected readonly log = signal<string[]>([]);

  private server: DemoEventServer | null = null;
  private dropped = false;
  private arrived = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.dropped = true;
      this.server?.close();
      this.server = null;
    });
  }

  /** Runs four events through one drop, and answers with how many the page really missed. */
  async run(): Promise<Missed | null> {
    const history: string[] = [];
    const server = new DemoEventServer((connection) => {
      // The practice server does this: it keeps its events, and a page that comes back says what
      // it saw last, so it gets what came after.
      if (this.replay()) {
        const last = Number(connection.lastEventId || '0');
        for (const text of history.slice(last)) connection.send(text);
      }
    }, 300);
    this.server = server;
    this.arrived = 0;

    let opens = 0;
    const source = server.connect('/orders/stream');
    source.onopen = () => {
      opens++;
      this.log.update((log) => [...log, opens === 1 ? 'connected' : 'connected again']);
    };
    source.onmessage = ({ data }) => {
      this.arrived++;
      this.log.update((log) => [...log, `${data} arrived`]);
    };

    // Four events. Two happen while the line is down.
    const happen = (order: number, down: boolean): void => {
      const id = this.replay() ? `id: ${order}\n` : '';
      const text = `${id}data: order ${order}\n\n`;
      history.push(text);
      server.send(text);
      if (down) {
        this.log.update((log) => [...log, `order ${order} happened, while the line was down`]);
      }
    };

    await pause(400);
    happen(1, false);
    await pause(400);
    happen(2, false);
    await pause(400);
    if (this.dropped) return null;

    server.drop();
    this.log.update((log) => [...log, 'the line went down']);
    happen(3, true);
    await pause(100);
    happen(4, true);
    await pause(100);
    await pause(700);
    if (this.dropped) return null;

    return { total: history.length, arrived: this.arrived };
  }
}
