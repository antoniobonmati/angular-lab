import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { DemoWebSocketServer } from '../a-conversation-both-ways/demo-websocket';
import { Measured } from './demo';
import { InDepth } from './in-depth';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
  selector: 'app-polling-sse-or-websocket',
  imports: [BuildIt, CodeSample, Experiment, InDepth, Measured, RouterLink],
  templateUrl: './polling-sse-or-websocket.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class PollingSseOrWebsocket {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly measured = viewChild.required(Measured);
  private destroyed = false;

  protected readonly listening = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{
    guess: number;
    count: number;
    listening: boolean;
    changes: number;
    messages: string;
  } | null>(null);
  /** A new number draws a new demo, and drops the run of the old one. */
  protected readonly round = signal(0);

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  protected setListening(listening: boolean): void {
    this.listening.set(listening);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** The same four seconds over three ways: the server changes B, C, D at 0.85, 1.65, 2.45 s. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.result.set(null);
    this.view.detectChanges();

    const measured = this.measured();
    measured.start();
    const server = new DemoEventServer();
    const sockets = new DemoWebSocketServer();
    const dropped = () => this.destroyed || this.round() !== round;
    const steps: { at: number; do: () => void }[] = [];
    let value = 'A';

    // The listening page: one connection, the server writes as things happen.
    const source = server.connect('/api/orders');
    source.onmessage = (event) => measured.sseGot(event.data);
    // The talking page: one connection, used both ways.
    const socket = sockets.connect();
    socket.onopen = () => measured.socketSent('watch');
    socket.onmessage = (event) => measured.socketGot(event.data);

    for (const [at, letter] of [
      [850, 'B'],
      [1650, 'C'],
      [2450, 'D'],
    ] as const) {
      steps.push({
        at,
        do: () => {
          value = letter;
          server.send(`data: ${letter}\n\n`);
          sockets.broadcast(letter);
        },
      });
    }
    let shown = 'A';
    for (let at = 600; at <= 3600; at += 600) {
      steps.push({
        at,
        do: () => {
          measured.pollAsk(value, value !== shown);
          shown = value;
        },
      });
    }
    steps.sort((a, b) => a.at - b.at);

    try {
      await pause(0); // both connections open
      if (dropped()) return;
      let elapsed = 0;
      for (const step of steps) {
        measured.tick(step.at);
        await pause(step.at - elapsed);
        elapsed = step.at;
        if (dropped()) return;
        step.do();
      }
      await pause(100);
      if (dropped()) return;
      measured.sseDone(server.requests());
      const messages = measured.messageCount();
      this.result.set({
        guess,
        count: this.listening() ? server.requests() : measured.pollCount(),
        listening: this.listening(),
        changes: measured.changeCount(),
        messages: `${messages.sent} sent, ${messages.got} got`,
      });
    } finally {
      server.close();
      sockets.close();
    }
  }

  protected readonly tokenCode = `export const LIVE = new InjectionToken<Observable<Update>>('LIVE');

@Component({
  providers: [SSE_LIVE], // swap this for POLL_LIVE or WS_LIVE
  template: '<p>{{ latest() }}</p>',
})
export class Board {
  private readonly live = inject(LIVE);
  readonly latest = toSignal(this.live, { initialValue: 'nothing yet' });
}`;

  // The "Now build it" solution: the source of live.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly liveCode = `export interface Update {
  readonly events: number;
}

export const LIVE = new InjectionToken<Observable<Update>>('LIVE');

/** The ask way: the page asks the practice server once a second. */
export const POLL_LIVE: Provider = {
  provide: LIVE,
  useFactory: () => {
    const http = inject(HttpClient);
    return timer(0, 1000).pipe(
      switchMap(() => http.get<{ events: number }>('http://localhost:4300')),
    );
  },
};

/** The listening way: the server speaks first. */
export const SSE_LIVE: Provider = {
  provide: LIVE,
  useFactory: () =>
    new Observable<Update>((subscriber) => {
      const source = new EventSource('http://localhost:4300/orders/stream');
      let events = 0;
      for (const name of ['order-placed', 'order-paid', 'order-shipped']) {
        source.addEventListener(name, () => subscriber.next({ events: ++events }));
      }
      return () => source.close();
    }),
};

/** The talking way: each message on the socket counts one event. */
export const WS_LIVE: Provider = {
  provide: LIVE,
  useFactory: () =>
    new Observable<Update>((subscriber) => {
      let events = 0;
      const socket = new WebSocket('ws://localhost:4301');
      socket.onopen = () => socket.send('watch');
      socket.onmessage = () => subscriber.next({ events: ++events });
      socket.onclose = () => subscriber.complete();
      return () => socket.close();
    }),
};

@Component({
  selector: 'app-board',
  template: '<p>{{ events().events }} events so far.</p>',
})
export class Board {
  private readonly live = inject(LIVE);
  readonly events = toSignal(this.live, { initialValue: { events: 0 } });
}`;
}
