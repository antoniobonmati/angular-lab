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
  styleUrls: ['../../lesson/lesson.css', '../let-the-server-speak-first/task.css'],
})
export class AConversationBothWays {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly line = viewChild.required(SocketLine);
  private destroyed = false;

  protected readonly reconnecting = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{
    guess: number;
    count: number;
    reconnecting: boolean;
    code: number | null;
    sent: number;
    got: number;
  } | null>(null);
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

  /** The server sends three prices and drops the line twice, with the switch on or off. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.result.set(null);
    this.view.detectChanges();

    const line = this.line();
    const reconnecting = this.reconnecting();
    const server = new DemoWebSocketServer((connection, data) => {
      if (data === 'watch') connection.send('watching');
    });
    const dropped = () => this.destroyed || this.round() !== round;
    let sent = 0;
    const price = () => server.broadcast(`price ${4 + sent++}`);
    const drop = () => server.dropAll();
    const script = [
      [500, price],
      [1000, drop],
      [1800, price],
      [2200, drop],
      [3400, price],
    ] as const;

    line.start(server, reconnecting);
    try {
      let elapsed = 0;
      for (const [at, step] of script) {
        await pause(at - elapsed);
        elapsed = at;
        if (dropped()) return;
        step();
      }
      await pause(400);
      if (dropped()) return;
      this.result.set({
        guess,
        reconnecting,
        count: line.again(),
        code: line.closeCode(),
        sent,
        got: line.prices(),
      });
    } finally {
      line.stop();
      server.close();
    }
  }

  protected readonly silenceCode = `socket.onclose = (event) => {
  this.status.set(\`closed (code \${event.code})\`);
};
// Nothing else happens: this socket never connects again.`;

  protected readonly retryCode = `socket.onopen = () => (this.tries = 0); // a good line starts the waits again
socket.onclose = () => {
  if (this.stopped) return; // the component is gone
  const wait = Math.min(1000 * 2 ** this.tries++, 30_000) + Math.random() * 1000;
  this.timer = setTimeout(() => this.connect(), wait); // clear it when the component goes
};`;

  // The "Now build it" solution: the source of reconnect.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly tryCode = `@Component({
  selector: 'app-try',
  template: \`
    <p>The line is {{ state() }}. Last close code: {{ code() ?? 'none' }}.</p>
    <button type="button" [disabled]="state() !== 'open'" (click)="send()">Send hello</button>
    <ol>
      @for (line of log(); track $index) {
        <li>{{ line }}</li>
      }
    </ol>
  \`,
})
export class Try {
  private socket?: WebSocket;
  private timer?: ReturnType<typeof setTimeout>;
  private tries = 0;
  private stopped = false;

  protected readonly state = signal<'connecting' | 'open' | 'closed'>('connecting');
  protected readonly code = signal<number | null>(null);
  protected readonly log = signal<readonly string[]>([]);

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.stopped = true;
      clearTimeout(this.timer);
      this.socket?.close();
    });
    this.connect();
  }

  protected send(): void {
    this.socket?.send('hello from the page');
  }

  private connect(): void {
    this.state.set('connecting');
    const socket = new WebSocket('ws://localhost:4301');
    this.socket = socket;
    socket.onopen = () => {
      this.tries = 0; // a good line starts the waits again
      this.state.set('open');
      this.note('connected');
    };
    socket.onmessage = (event) => this.note(\`received: \${event.data}\`);
    socket.onclose = (event) => {
      if (this.stopped) return;
      this.state.set('closed');
      this.code.set(event.code);
      // 1, 2, 4 ... seconds, at most 30, plus up to one more.
      const wait = Math.min(1000 * 2 ** this.tries++, 30_000) + Math.random() * 1000;
      const seconds = (wait / 1000).toFixed(1);
      this.note(\`closed (code \${event.code}), trying again in \${seconds} s\`);
      this.timer = setTimeout(() => this.connect(), wait);
    };
  }

  private note(text: string): void {
    this.log.update((all) => [...all, text]);
  }
}

@Component({
  selector: 'app-chat',
  imports: [Try],
  template: \`
    <button type="button" (click)="shown.set(!shown())">{{ shown() ? 'Remove' : 'Add' }}</button>
    @if (shown()) {
      <app-try />
    }
  \`,
})
export class Chat {
  protected readonly shown = signal(true);
}`;
}
