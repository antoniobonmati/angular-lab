// The demo: three pages follow the same server for four seconds, one per way. Each one really
// connects or asks, and what it shows is counted from what it got.
import { HttpClient } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, Signal, signal } from '@angular/core';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { DemoSocket, DemoWebSocketServer } from '../a-conversation-both-ways/demo-websocket';

interface Line {
  readonly at: number;
  readonly text: string;
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
export const seconds = (at: number) => (at / 1000).toFixed(1);

/** What the run shows: one column per way, every line measured as it happened. */
@Component({
  selector: 'app-measured',
  template: `
    @if (requests(); as requests) {
      <div class="ways">
        <section>
          <h3>Asking, every 0.6 s</h3>
          <ol aria-label="The asks, in order">
            @for (line of poll(); track $index) {
              <li>{{ seconds(line.at) }} s {{ line.text }}</li>
            }
          </ol>
          <p class="total">
            {{ plural(requests.asking(), 'request') }}, {{ brought() }} brought a change
          </p>
        </section>
        <section>
          <h3>Listening, with EventSource</h3>
          <ol aria-label="The updates, in order">
            @for (line of sse(); track $index) {
              <li>{{ seconds(line.at) }} s {{ line.text }}</li>
            }
          </ol>
          <p class="total">
            {{ plural(requests.listening(), 'request') }}, {{ plural(sse().length, 'change') }} on
            it
          </p>
        </section>
        <section>
          <h3>WebSocket</h3>
          <ol aria-label="The messages, in order">
            @for (line of talk(); track $index) {
              <li>{{ seconds(line.at) }} s {{ line.text }}</li>
            }
          </ol>
          <p class="total">
            {{ plural(connections(), 'connection') }}, {{ plural(sent() + got(), 'message') }}:
            {{ sent() }} sent, {{ got() }} got
          </p>
        </section>
      </div>
    }
  `,
  styleUrl: './demo.css',
})
export class Measured {
  protected readonly requests = signal<
    { asking: Signal<number>; listening: Signal<number> } | undefined
  >(undefined);
  protected readonly poll = signal<readonly Line[]>([]);
  private source?: EventSource;
  private socket?: DemoSocket;
  private started = 0;
  private letter = 'A';

  /** What the run measured. */
  readonly sse = signal<readonly Line[]>([]);
  readonly talk = signal<readonly Line[]>([]);
  readonly brought = signal(0);
  readonly connections = signal(0);
  readonly sent = signal(0);
  readonly got = signal(0);
  private readonly askedAt = signal<readonly number[]>([]);
  /** When each ask was made, in seconds. */
  readonly times = computed(() => this.askedAt().map(seconds).join(', '));

  protected readonly plural = plural;
  protected readonly seconds = seconds;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  /** The run starts: the three columns appear, and two pages connect. */
  start(asking: Signal<number>, events: DemoEventServer, sockets: DemoWebSocketServer): void {
    this.started = Date.now();
    this.requests.set({ asking, listening: events.requests });

    this.source = events.connect('/api/letter');
    this.source.onmessage = ({ data }) => this.add(this.sse, `got ${data}`);

    const socket = sockets.connect();
    this.socket = socket;
    socket.onopen = () => {
      this.connections.update((count) => count + 1);
      socket.send('watch');
      this.sent.update((count) => count + 1);
      this.add(this.talk, 'sent: watch');
    };
    socket.onmessage = ({ data }) => {
      this.got.update((count) => count + 1);
      this.add(this.talk, `got: ${data}`);
    };
  }

  /** One ask by the asking page: a request for the letter the server holds right now. */
  ask(http: HttpClient): void {
    const at = Date.now() - this.started;
    this.askedAt.update((all) => [...all, at]);
    http.get<string>('/api/letter').subscribe((letter) => {
      const changed = letter !== this.letter;
      this.letter = letter;
      if (changed) this.brought.update((count) => count + 1);
      this.add(this.poll, `asked: got ${letter} (${changed ? 'change' : 'no change'})`);
    });
  }

  /** Closes what the pages opened. */
  stop(): void {
    this.source?.close();
    this.socket?.close();
  }

  private add(lines: typeof this.poll, text: string): void {
    lines.update((all) => [...all, { at: Date.now() - this.started, text }]);
  }
}
