import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  EnvironmentInjector,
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
import { demoHttpServer } from '../let-the-server-speak-first/demo-http';
import { DemoWebSocketServer } from '../a-conversation-both-ways/demo-websocket';
import { Measured } from './demo';
import { InDepth } from './in-depth';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
  selector: 'app-polling-sse-or-websocket',
  imports: [BuildIt, CodeSample, Experiment, InDepth, Measured, RouterLink],
  templateUrl: './polling-sse-or-websocket.html',
  styleUrls: ['../../lesson/lesson.css', '../let-the-server-speak-first/task.css'],
})
export class PollingSseOrWebsocket {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly injector = inject(EnvironmentInjector);
  private readonly measured = viewChild.required(Measured);
  private destroyed = false;

  protected readonly listening = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{
    guess: number;
    count: number;
    listening: boolean;
    asked: number;
    times: string;
    brought: number;
    opened: number;
    changes: number;
    connections: number;
    sent: number;
    got: number;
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

  /** The same four seconds over three ways: the server changes B, C, D at 0.8, 1.6, 2.6 s. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.result.set(null);
    this.view.detectChanges();

    const measured = this.measured();
    const listening = this.listening();
    const dropped = () => this.destroyed || this.round() !== round;
    let letter = 'A';
    const events = new DemoEventServer();
    const sockets = new DemoWebSocketServer();
    const api = demoHttpServer(this.injector, () => letter);

    const change = (next: string) => () => {
      letter = next;
      events.send(`data: ${next}\n\n`);
      sockets.broadcast(next);
    };
    const ask = () => measured.ask(api.http);
    const script = [
      [600, ask],
      [800, change('B')],
      [1200, ask],
      [1600, change('C')],
      [1800, ask],
      [2400, ask],
      [2600, change('D')],
      [3000, ask],
      [3600, ask],
    ] as const;

    measured.start(api.requests, events, sockets);
    try {
      let elapsed = 0;
      for (const [at, step] of script) {
        await pause(at - elapsed);
        elapsed = at;
        if (dropped()) return;
        step();
      }
      await pause(100);
      if (dropped()) return;
      this.result.set({
        guess,
        listening,
        count: listening ? events.requests() : api.requests(),
        asked: api.requests(),
        times: measured.times(),
        brought: measured.brought(),
        opened: events.requests(),
        changes: measured.sse().length,
        connections: measured.connections(),
        sent: measured.sent(),
        got: measured.got(),
      });
    } finally {
      measured.stop();
      events.close();
      sockets.close();
      api.close();
    }
  }

  protected readonly tokenCode = `// live.ts
export const LIVE = new InjectionToken<Observable<Update>>('LIVE');

// board.ts knows the token, not the way
export class Board {
  private readonly live = inject(LIVE);
  readonly latest = toSignal(this.live, { initialValue: { events: 0 } });
}

// app.config.ts is the one place that knows
providers: [SSE_LIVE],`;

  // The "Now build it" solution: the sources of live.ts, board.ts and live.config.ts.
  // build-it.spec.ts runs those files and checks that this is the same code.
  protected readonly liveCode = `// live.ts
export interface Update {
  readonly events: number;
}

export const LIVE = new InjectionToken<Observable<Update>>('LIVE');

/** The asking way: ask the practice server once a second. */
export const POLL_LIVE: Provider = {
  provide: LIVE,
  useFactory: () => {
    const http = inject(HttpClient);
    return timer(0, 1000).pipe(
      // A slow answer is waited for, and a failed ask does not end the asking.
      exhaustMap(() => http.get<Update>('http://localhost:4300').pipe(catchError(() => EMPTY))),
    );
  },
};

/** The listening way: the server speaks first. Its event ids count its events. */
export const SSE_LIVE: Provider = {
  provide: LIVE,
  useFactory: () =>
    new Observable<Update>((subscriber) => {
      const source = new EventSource('http://localhost:4300/orders/stream');
      for (const name of ['order-placed', 'order-paid', 'order-shipped']) {
        source.addEventListener(name, (event) =>
          subscriber.next({ events: Number(event.lastEventId) }),
        );
      }
      return () => source.close();
    }),
};

/** The number in a message like {"events": 7}. The other side can send any text. */
function eventsIn(text: string): number | undefined {
  try {
    const { events } = JSON.parse(text) as Partial<Update>;
    return typeof events === 'number' ? events : undefined;
  } catch {
    return undefined;
  }
}

/** The talking way: each message says how many events there are. */
export const WS_LIVE: Provider = {
  provide: LIVE,
  useFactory: () =>
    new Observable<Update>((subscriber) => {
      const socket = new WebSocket('ws://localhost:4301');
      socket.onmessage = (event) => {
        const events = eventsIn(event.data);
        if (events !== undefined) subscriber.next({ events });
      };
      return () => socket.close();
    }),
};`;

  protected readonly boardCode = `// board.ts
@Component({
  selector: 'app-board',
  template: '<p>{{ latest().events }} events so far.</p>',
})
export class Board {
  private readonly live = inject(LIVE);
  readonly latest = toSignal(this.live, { initialValue: { events: 0 } });
}`;

  protected readonly configCode = `// app.config.ts
export const appConfig: ApplicationConfig = {
  // Keep the providers your project already has, and add one of the three.
  providers: [POLL_LIVE], // or SSE_LIVE, or WS_LIVE
};`;
}
