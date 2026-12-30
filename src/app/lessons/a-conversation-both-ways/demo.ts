// The demo's page end: it opens a socket on a small server, sends, hears, and may connect again
// from onclose.
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DemoSocket, DemoWebSocketServer } from './demo-websocket';

interface Line {
  readonly at: number;
  readonly text: string;
}

/** How long the demo's page waits before it connects again. */
const WAIT = 400;

/** What the demo's page shows: the conversation, and the connections after the first one. */
@Component({
  selector: 'app-socket-line',
  template: `
    @if (lines().length > 0) {
      <ol aria-label="The conversation, in order">
        @for (line of lines(); track $index) {
          <li>{{ at(line.at) }} {{ line.text }}</li>
        }
      </ol>
      <p class="total">{{ again() }} connections after the first one.</p>
    }
  `,
  styleUrl: './demo.css',
})
export class SocketLine {
  private readonly lines = signal<readonly Line[]>([]);
  private socket?: DemoSocket;
  private timer?: ReturnType<typeof setTimeout>;
  private started = 0;

  /** What the run measured. */
  readonly again = signal(0);
  readonly prices = signal(0);
  readonly closeCode = signal<number | null>(null);

  protected readonly at = (at: number) => `${(at / 1000).toFixed(1)} s`;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  /** Opens the first socket. With `reconnect`, every close opens the next one. */
  start(server: DemoWebSocketServer, reconnect: boolean): void {
    this.started = Date.now();
    this.open(server, reconnect);
  }

  /** Closes the socket and forgets the try that is waiting. */
  stop(): void {
    clearTimeout(this.timer);
    if (!this.socket) return;
    this.socket.onopen = this.socket.onmessage = this.socket.onclose = null;
    this.socket.close();
  }

  private open(server: DemoWebSocketServer, reconnect: boolean): void {
    const socket = server.connect();
    this.socket = socket;
    socket.onopen = () => {
      this.say('connected');
      socket.send('watch');
      this.say('sent: watch');
    };
    socket.onmessage = ({ data }) => {
      if (data.startsWith('price')) this.prices.update((count) => count + 1);
      this.say(`got: ${data}`);
    };
    socket.onclose = ({ code }) => {
      this.closeCode.set(code);
      this.say(`closed (code ${code})`);
      if (!reconnect) return;
      this.timer = setTimeout(() => {
        this.again.update((count) => count + 1);
        this.open(server, reconnect);
      }, WAIT);
    };
  }

  private say(text: string): void {
    this.lines.update((all) => [...all, { at: Date.now() - this.started, text }]);
  }
}
