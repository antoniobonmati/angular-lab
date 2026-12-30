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
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { demoHttpServer } from '../let-the-server-speak-first/demo-http';
import { Requests, SensorServer, seconds } from './demo';
import { InDepth } from './in-depth';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
  selector: 'app-ask-every-few-seconds',
  imports: [BuildIt, CodeSample, Experiment, InDepth, Requests],
  templateUrl: './ask-every-few-seconds.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class AskEveryFewSeconds {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly injector = inject(EnvironmentInjector);
  private readonly requests = viewChild.required(Requests);
  private destroyed = false;

  protected readonly spaced = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{
    guess: number;
    asked: number;
    changed: number;
    fresh: string;
    missed: string;
    times: string;
    first: { letter: string; happened: string; shown: string };
    spaced: boolean;
  } | null>(null);
  /** A new number draws a new demo, and drops the run of the old one. */
  protected readonly round = signal(0);

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  protected setSpaced(spaced: boolean): void {
    this.spaced.set(spaced);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Asks on a timer while the server changes, and counts what came back. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.result.set(null);
    this.view.detectChanges();

    const requests = this.requests();
    const every = this.spaced() ? 1300 : 500;
    const server = new SensorServer();
    const api = demoHttpServer(this.injector, () => server.value());
    const dropped = () => this.destroyed || this.round() !== round;

    requests.start(server);
    server.start();
    try {
      let elapsed = 0;
      for (let at = 500; at <= 3500; at += every) {
        await pause(at - elapsed);
        elapsed = at;
        if (dropped()) return;
        requests.ask(api.http);
      }
      await pause(100);
      if (dropped()) return;
      const changes = requests.changes();
      const fresh = changes.map((ask) => ask.got);
      const [first] = changes;
      this.result.set({
        guess,
        asked: api.requests(),
        changed: changes.length,
        fresh: fresh.join(', '),
        missed: [...server.happened.keys()].filter((letter) => !fresh.includes(letter)).join(', '),
        times: requests.times(),
        first: {
          letter: first.got,
          happened: seconds(server.happened.get(first.got)!),
          shown: seconds(first.at),
        },
        spaced: this.spaced(),
      });
    } finally {
      server.stop();
      api.close();
    }
  }

  // Lines of samples.ts, which samples.spec.ts runs.
  protected readonly loopCode = `private async follow() {
  while (this.open) {
    try {
      this.shown.set(await firstValueFrom(this.http.get<string>(this.address)));
    } catch {
      // a failed ask must not end the loop: the next one tries again
    }
    await pause(this.every); // the wait starts after the answer, so asks never overlap
  }
}`;

  protected readonly exhaustCode = `interval(this.every)
  .pipe(
    exhaustMap(() => this.http.get<string>(this.address).pipe(catchError(() => EMPTY))),
    takeUntilDestroyed(this.destroyRef),
  )
  .subscribe((value) => this.shown.set(value));`;

  // The "Now build it" solution: the source of poll.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly pollCode = `const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A stand-in sensor. Each answer takes 300 ms, and the value changes three times. */
@Service()
export class Sensor {
  private readonly started = Date.now();
  readonly asked = signal(0);

  async ask(): Promise<string> {
    this.asked.update((count) => count + 1);
    await pause(300);
    const at = Date.now() - this.started;
    if (at >= 2500) return 'cold';
    if (at >= 1700) return 'hot';
    if (at >= 900) return 'warm';
    return 'cool';
  }
}

@Component({
  selector: 'app-room',
  template: '<p>The sensor says: {{ shown() }}</p>',
})
export class Room {
  private readonly sensor = inject(Sensor);
  private open = true;

  protected readonly shown = signal('…');

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.open = false));
    this.follow();
  }

  private async follow(): Promise<void> {
    while (this.open) {
      try {
        const value = await this.sensor.ask();
        this.shown.set(value);
      } catch {
        // A failed ask must not end the loop: the next one tries again.
      }
      await pause(700); // the wait starts after the answer, so asks never overlap
    }
  }
}

@Component({
  selector: 'app-house',
  imports: [Room],
  template: \`
    <button type="button" (click)="inside.set(!inside())">
      {{ inside() ? 'Leave the room' : 'Go back in' }}
    </button>
    @if (inside()) {
      <app-room />
    }
    <p>Asks so far: {{ sensor.asked() }}</p>
  \`,
})
export class House {
  protected readonly sensor = inject(Sensor);
  protected readonly inside = signal(true);
}`;
}
