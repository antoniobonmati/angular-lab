import { ChangeDetectorRef, Component, inject, input, signal, viewChild } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Flattening, FLATTENINGS, Sender } from './sender';

@Component({
  selector: 'app-switch-merge-concat-or-exhaust',
  imports: [BuildIt, CodeSample, Experiment, Sender],
  templateUrl: './switch-merge-concat-or-exhaust.html',
  styleUrls: ['../../lesson/lesson.css', './switch-merge-concat-or-exhaust.css'],
})
export class SwitchMergeConcatOrExhaust {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required(Sender);

  protected readonly flattenings = FLATTENINGS;
  protected readonly flattening = signal<Flattening>('mergeMap');
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  protected readonly running = signal(false);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setFlattening(flattening: Flattening): void {
    this.flattening.set(flattening);
    this.guess.set(null);
    this.result.set(null);
    this.running.set(false);
    this.round.update((round) => round + 1);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.result.set(null);
    this.round.update((round) => round + 1);
    const round = this.round();
    this.view.detectChanges();

    this.running.set(true);
    const demo = this.demo();
    await demo.play();
    // Another operator or another run has replaced this demo in the meantime.
    if (round !== this.round()) return;
    this.running.set(false);
    this.result.set({ guess, count: demo.answers() });
    this.progress.complete(this.slug());
  }

  protected readonly nestedCode = `this.presses.subscribe((press) => {
  // A subscription inside a subscription: nothing relates the two.
  this.save(press).subscribe((answer) => this.show(answer));
});`;

  protected readonly flatCode = `this.presses
  .pipe(
    switchMap((press) => this.save(press)), // or another of the four
    takeUntilDestroyed(this.destroyRef),
  )
  .subscribe((answer) => this.show(answer));`;

  protected readonly errorCode = `concatMap((press) =>
  this.save(press).pipe(
    catchError(() => of('failed')),
  ),
),`;

  protected readonly limitCode = `// At most 2 requests at a time; the rest wait.
mergeMap((file) => this.upload(file), 2),`;

  // The "Now build it" solution: the source of save-button.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly solutionCode = `@Component({
  selector: 'app-save-button',
  template: \`
    <button type="button" (click)="presses.next()">Save</button>
    <p role="status">{{ status() }}</p>
  \`,
})
export class SaveButton {
  protected readonly presses = new Subject<void>();
  protected readonly status = signal('');
  private saved = 0;

  constructor() {
    this.presses
      .pipe(
        exhaustMap(() => {
          this.status.set('Saving…');
          // timer() stands for a request that takes a second.
          return timer(1000);
        }),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.saved++;
        this.status.set(\`Saved \${this.saved} \${this.saved === 1 ? 'time' : 'times'}\`);
      });
  }
}`;
}
