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
import { Numbers } from './demo';
import { InDepth } from './in-depth';

const pause = () => new Promise((resolve) => setTimeout(resolve, 100));

@Component({
  selector: 'app-streams-into-signals',
  imports: [BuildIt, CodeSample, Experiment, InDepth, Numbers],
  templateUrl: './streams-into-signals.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class StreamsIntoSignals {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly numbers = viewChild.required(Numbers);
  private destroyed = false;

  protected readonly spaced = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number; spaced: boolean } | null>(
    null,
  );
  /** A new number draws new streams and a new signal. */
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

  /** Sends 1, 2 and 3 on a new stream, and counts what the last subscriber gets of them. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.result.set(null);
    this.view.detectChanges();
    const numbers = this.numbers();
    const spaced = this.spaced();
    const dropped = () => this.destroyed || this.round() !== round;
    // Lets toObservable() hand out the first value, 0, which is not one of the three.
    await pause();
    if (dropped()) return;
    numbers.last.set([]);

    for (const value of [1, 2, 3]) {
      numbers.stream.next(value);
      if (spaced) await pause();
    }
    await pause();
    if (dropped()) return;
    this.result.set({ guess, spaced, count: numbers.last().length });
  }

  protected readonly interopCode = `const stream = new Subject<number>();
const latest = toSignal(stream, {
  initialValue: 0,
});

toObservable(latest).subscribe(note);`;

  protected readonly sendCode = `for (const value of [1, 2, 3]) {
  stream.next(value);
}`;

  // The "Now build it" solution: the source of stopwatch.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly watchCode = `@Service()
export class Stops {
  readonly count = signal(0);
}

@Component({
  selector: 'app-stopwatch',
  template: '<p>Seconds: {{ seconds() }}</p>',
})
export class Stopwatch {
  private readonly stops = inject(Stops);

  readonly seconds = toSignal(
    interval(1000).pipe(
      map((tick) => tick + 1),
      finalize(() => this.stops.count.update((count) => count + 1)),
    ),
    { initialValue: 0 },
  );
}

@Component({
  selector: 'app-watch',
  imports: [Stopwatch],
  template: \`
    <button type="button" (click)="toggle()">{{ shown() ? 'Hide' : 'Show' }}</button>
    @if (shown()) {
      <app-stopwatch />
    }
    <p>Streams stopped: {{ stops.count() }}</p>
  \`,
})
export class Watch {
  protected readonly stops = inject(Stops);
  readonly shown = signal(true);

  toggle(): void {
    this.shown.update((shown) => !shown);
  }
}`;
}
