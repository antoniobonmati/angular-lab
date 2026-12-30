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
import { Requests, SensorServer } from './demo';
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
  private readonly requests = viewChild.required(Requests);
  private destroyed = false;

  protected readonly spaced = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{
    guess: number;
    asked: number;
    changed: number;
    fresh: string;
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
    server.start();
    requests.start(server);
    const dropped = () => this.destroyed || this.round() !== round;

    try {
      let elapsed = 0;
      for (let at = 500; at <= 3500; at += every) {
        await pause(at - elapsed);
        elapsed = at;
        if (dropped()) return;
        requests.ask(at);
      }
      await pause(100);
      if (dropped()) return;
    } finally {
      server.stop();
    }

    const asked = requests.asksCount();
    const fresh = requests.freshValues();
    this.result.set({
      guess,
      asked,
      changed: fresh.length,
      fresh: fresh.join(', '),
      spaced: this.spaced(),
    });
  }

  protected readonly loopCode = `private async follow() {
  while (this.open) {
    const answer = await firstValueFrom(this.http.get<Value>(this.address));
    this.shown.set(answer);
    await pause(this.every); // the wait starts after the answer, so asks never overlap
  }
}`;

  protected readonly exhaustCode = `interval(this.every)
  .pipe(exhaustMap(() => this.http.get<Value>(this.address)))
  .subscribe((value) => this.shown.set(value));`;

  // The "Now build it" solution: the source of poll.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly pollCode = `@Component({
  selector: 'app-room',
  template: \`
    <p>The sensor says: {{ shown() }}</p>
    <p>Asked {{ asks() }} times.</p>
  \`,
})
export class Room {
  private readonly sensor = new Sensor();
  private readonly destroyRef = inject(DestroyRef);
  private open = true;
  private readonly every = 700;

  readonly shown = signal('…');
  readonly asks = signal(0);

  constructor() {
    this.destroyRef.onDestroy(() => (this.open = false));
    this.follow();
  }

  private async follow(): Promise<void> {
    while (this.open) {
      const value = await this.sensor.ask();
      if (!this.open) return;
      this.asks.update((asks) => asks + 1);
      this.shown.set(value);
      await pause(this.every); // the wait starts after the answer, so asks never overlap
    }
  }
}`;
}
