// The demo's page end: it opens sockets on a small server, sends, hears, and may reconnect.
import { Component, input, signal } from '@angular/core';
import { DemoClose, DemoWebSocketServer } from './demo-websocket';

interface Line {
  readonly at: number;
  readonly text: string;
}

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
      <p class="total">{{ connections() }} connections after the first one.</p>
    }
  `,
  styleUrl: './demo.css',
})
export class SocketLine {
  readonly reconnecting = input(false);

  private readonly lines = signal<readonly Line[]>([]);
  private readonly connections = signal(0);
  private server?: DemoWebSocketServer;
  private now = 0;

  protected readonly shown = this.lines.asReadonly();
  protected readonly count = this.connections.asReadonly();
  protected readonly at = (at: number) => `${(at / 1000).toFixed(1)} s`;

  /** The run's clock, so every line shows when it really happened. */
  tick(at: number): void {
    this.now = at;
  }

  /** Opens a socket to the server, and hears what it says. */
  open(server: DemoWebSocketServer): void {
    this.server = server;
    const socket = server.connect();
    socket.onopen = () => {
      this.say('connected');
      this.say('sent: watch');
      socket.send('watch'); // the server answers on its own
    };
    socket.onmessage = (event) => this.say(`got: ${event.data}`);
    socket.onclose = (close: DemoClose) => this.say(`closed (code ${close.code})`);
  }

  /** The page's own reconnect: it opens the socket again. */
  connectedAgain(): void {
    if (!this.server) return;
    this.connections.update((count) => count + 1);
    this.say(`connected again (try ${this.connections()})`);
    this.open(this.server);
  }

  /** What the run measured. */
  reconnectedCount(): number {
    return this.connections();
  }

  private say(text: string): void {
    this.lines.update((all) => [...all, { at: this.now, text }]);
  }
}
