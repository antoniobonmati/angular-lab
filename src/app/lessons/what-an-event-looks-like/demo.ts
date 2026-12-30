import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { DemoEventServer } from '../../demo-api/demo-event-source';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The demo: the raw stream arrives in pieces, and the page hears what the browser makes of it. */
@Component({
  selector: 'app-event-wire',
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
export class Wire {
  /** Whether the server adds the missing blank line at the end of the stream. */
  readonly complete = input(false);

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

  /** Sends the stream the way a server would, and answers with how many events the page heard. */
  async run(): Promise<number | null> {
    const server = new DemoEventServer();
    this.server = server;
    const source = server.connect('/orders/stream');
    source.onmessage = ({ data }) => this.heard.update((heard) => [...heard, data]);

    const end = this.complete() ? '\n\n' : '\n';
    const chunks = [
      ': still here\n\n',
      'data: {"order":1}\n\n',
      'who: me\n\n',
      `data: {"order":2}${end}`,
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
