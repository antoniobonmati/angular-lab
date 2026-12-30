import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { DemoWebSocketServer } from './demo-websocket';
import { SocketLine } from './demo';
import { InDepth } from './in-depth';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
  selector: 'app-a-conversation-both-ways',
  imports: [BuildIt, CodeSample, Experiment, InDepth, SocketLine],
  templateUrl: './a-conversation-both-ways.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class AConversationBothWays {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly line = viewChild.required(SocketLine);
  private destroyed = false;

  protected readonly reconnecting = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new demo, and drops the run of the old one. */
  protected readonly round = signal(0);

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  protected setReconnecting(reconnecting: boolean): void {
    this.reconnecting.set(reconnecting);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Runs the four seconds: the server sends prices, and drops the line at 1.5 seconds. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.result.set(null);
    this.view.detectChanges();

    const line = this.line();
    const server = new DemoWebSocketServer((connection, data) => {
      if (data === 'watch') connection.send('watching');
    });
    const dropped = () => this.destroyed || this.round() !== round;

    line.tick(0);
    line.open(server);
    await pause(0);
    if (dropped()) return;
    line.tick(600);
    await pause(600);
    if (dropped()) return;
    server.broadcast('price 4');
    line.tick(1200);
    await pause(600);
    if (dropped()) return;
    server.broadcast('price 5');
    line.tick(1500);
    await pause(300);
    if (dropped()) return;
    server.dropAll();

    if (this.reconnecting()) {
      line.tick(1900);
      await pause(400);
      if (dropped()) return;
      line.connectedAgain();
      await pause(0);
      if (dropped()) return;
    }

    line.tick(2400);
    await pause(this.reconnecting() ? 500 : 900);
    if (dropped()) return;
    server.broadcast('price 6'); // with the line down, this goes nowhere

    if (this.reconnecting()) {
      line.tick(2700);
      await pause(300);
      if (dropped()) return;
      server.dropAll();
      line.tick(3500);
      await pause(800);
      if (dropped()) return;
      line.connectedAgain();
      await pause(0);
      if (dropped()) return;
    }

    line.tick(3800);
    await pause(100);
    if (dropped()) return;
    this.result.set({ guess, count: line.reconnectedCount() });
  }

  protected readonly silenceCode = `socket.onclose = (event) => {
  this.status.set(\`closed (code \${event.code})\`);
};
// The browser stops here. Nothing connects again.`;

  protected readonly retryCode = `socket.onclose = (event) => {
  this.status.set(\`closed (code \${event.code})\`);
  this.tries++;
  const wait = Math.min(1000 * 2 ** this.tries, 30_000) + Math.random() * 1000;
  setTimeout(() => this.connect(), wait);
};`;

  // The "Now build it" solution: the source of reconnect.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly tryCode = `@Component({
  selector: 'app-try',
  template: \`
    <p>readyState: {{ state() }}</p>
    <p>Closes: {{ closes() }}. Last code: {{ code() }}.</p>
    <ol>
      @for (line of log(); track $index) {
        <li>{{ line }}</li>
      }
    </ol>
  \`,
})
export class Try {
  private readonly destroyRef = inject(DestroyRef);
  private open = true;
  private tries = 0;

  readonly state = signal('connecting');
  readonly closes = signal(0);
  readonly code = signal<number | null>(null);
  readonly log = signal<string[]>([]);

  constructor() {
    this.destroyRef.onDestroy(() => (this.open = false));
    this.connect();
  }

  private connect(): void {
    const socket = new WebSocket('ws://localhost:4301');
    this.note('opening');
    socket.onopen = () => {
      this.state.set('open');
      this.tries = 0;
    };
    socket.onclose = (event) => {
      this.state.set('closed');
      this.closes.update((closes) => closes + 1);
      this.code.set(event.code);
      if (!this.open) return;
      this.tries++;
      const wait = Math.min(1000 * 2 ** (this.tries - 1), 30_000) + Math.random();
      this.note(\`trying again in \${Math.round(wait)} ms\`);
      setTimeout(() => {
        if (this.open) this.connect();
      }, wait);
    };
  }

  private note(text: string): void {
    this.log.update((all) => [...all, text]);
  }
}`;
}
