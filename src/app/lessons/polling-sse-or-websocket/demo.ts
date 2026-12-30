// The demo: three pages follow the same server for four seconds, one per way. All three are
// measured as they run.
import { Component, computed, signal } from '@angular/core';

interface Line {
  readonly at: number;
  readonly text: string;
}

/** What the run shows: one column per way, every line measured as it happened. */
@Component({
  selector: 'app-measured',
  template: `
    @if (started()) {
      <div class="ways">
        <section>
          <h3>Asking, every 0.6 s</h3>
          <ol aria-label="The asks, in order">
            @for (line of poll(); track $index) {
              <li>{{ at(line.at) }} {{ line.text }}</li>
            }
          </ol>
          <p class="total">{{ pollTotal() }}</p>
        </section>
        <section>
          <h3>Listening, with EventSource</h3>
          <ol aria-label="The updates, in order">
            @for (line of sse(); track $index) {
              <li>{{ at(line.at) }} {{ line.text }}</li>
            }
          </ol>
          <p class="total">{{ sseTotal() }}</p>
        </section>
        <section>
          <h3>WebSocket</h3>
          <ol aria-label="The messages, in order">
            @for (line of socket(); track $index) {
              <li>{{ at(line.at) }} {{ line.text }}</li>
            }
          </ol>
          <p class="total">{{ socketTotal() }}</p>
        </section>
      </div>
    }
  `,
  styleUrl: './demo.css',
})
export class Measured {
  private readonly poll = signal<readonly Line[]>([]);
  private readonly sse = signal<readonly Line[]>([]);
  private readonly socket = signal<readonly Line[]>([]);
  private readonly sseRequests = signal(0);
  private readonly sent = signal(0);
  private readonly got = signal(0);
  private readonly started = signal(false);
  private now = 0;

  protected readonly at = (at: number) => `${(at / 1000).toFixed(1)} s`;
  protected readonly pollTotal = computed(() => {
    const changes = this.poll().filter((line) => line.text.includes('(change)')).length;
    return `${this.poll().length} requests, ${changes} brought a change`;
  });
  protected readonly sseTotal = computed(
    () => `${this.sseRequests()} request, ${this.sse().length} changes on it`,
  );
  protected readonly socketTotal = computed(() => {
    const messages = this.sent() + this.got();
    return `1 connection, ${messages} messages: ${this.sent()} sent, ${this.got()} got`;
  });

  /** The run's clock, so every line shows when it really happened. */
  tick(at: number): void {
    this.now = at;
  }

  /** The run starts: the three columns appear, empty. */
  start(): void {
    this.started.set(true);
  }

  /** One ask by the asking page: the answer is whatever the server holds right now. */
  pollAsk(got: string, changed: boolean): void {
    this.push(this.poll, `asked: got ${got} (${changed ? 'change' : 'no change'})`);
  }

  /** An update the listening page heard on its connection. */
  sseGot(data: string): void {
    this.push(this.sse, `got ${data}`);
  }

  /** A message the talking page sent. */
  socketSent(text: string): void {
    this.sent.update((count) => count + 1);
    this.push(this.socket, `sent: ${text}`);
  }

  /** A message the talking page got. */
  socketGot(text: string): void {
    this.got.update((count) => count + 1);
    this.push(this.socket, `got: ${text}`);
  }

  /** The run measured the listening page's requests. */
  sseDone(requests: number): void {
    this.sseRequests.set(requests);
  }

  /** What the run measured. */
  pollCount(): number {
    return this.poll().length;
  }

  changeCount(): number {
    return this.poll().filter((line) => line.text.includes('(change)')).length;
  }

  messageCount(): { sent: number; got: number } {
    return { sent: this.sent(), got: this.got() };
  }

  private push(where: typeof this.poll, text: string): void {
    where.update((all) => [...all, { at: this.now, text }]);
  }
}
