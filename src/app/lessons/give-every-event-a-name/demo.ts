import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { DemoEventServer } from '../../demo-api/demo-event-source';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The demo: three events arrive, and the page hears what its listeners hear. */
@Component({
  selector: 'app-event-names',
  template: `
    <p>The page heard:</p>
    <ul>
      @for (line of heard(); track line) {
        <li>
          <code>{{ line }}</code>
        </li>
      }
    </ul>
    @if (heard().length === 0) {
      <p class="note">Nothing so far.</p>
    }
  `,
  styleUrl: './demo.css',
})
export class Names {
  /** Whether the page also listens for the named events with addEventListener. */
  readonly named = input(false);

  protected readonly heard = signal<string[]>([]);

  private server: DemoEventServer | null = null;
  private dropped = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.dropped = true;
      this.server?.close();
      this.server = null;
    });
  }

  /** Sends three events the way a server would, and answers with how many the page heard. */
  async run(): Promise<number | null> {
    const server = new DemoEventServer();
    this.server = server;
    const source = server.connect('/orders/stream');
    source.onmessage = ({ data }) => this.heard.update((heard) => [...heard, `message: ${data}`]);
    if (this.named()) {
      source.addEventListener('order-paid', ({ data }) => {
        this.heard.update((heard) => [...heard, `order-paid: ${data}`]);
      });
      source.addEventListener('order-shipped', ({ data }) => {
        this.heard.update((heard) => [...heard, `order-shipped: ${data}`]);
      });
    }

    const chunks = [
      'data: {"order":1}\n\n',
      'event: order-paid\ndata: {"order":2}\n\n',
      'event: order-shipped\ndata: {"order":3}\n\n',
    ];
    for (const chunk of chunks) {
      await pause(600);
      if (this.dropped) return null;
      server.send(chunk);
    }
    await pause(400);
    if (this.dropped) return null;
    return this.heard().length;
  }
}
