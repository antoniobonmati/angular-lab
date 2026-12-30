import { ChangeDetectorRef, Component, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Visits } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-close-what-you-open',
  imports: [BuildIt, CodeSample, Experiment, InDepth, RouterLink, Visits],
  templateUrl: './close-what-you-open.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class CloseWhatYouOpen {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly visits = viewChild.required(Visits);

  /** The switch: whether the page closes its connection when it is destroyed. */
  protected readonly closes = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number; closes: boolean } | null>(
    null,
  );
  /** A new round draws a new demo. */
  protected readonly round = signal(0);

  protected setCloses(closes: boolean): void {
    this.closes.set(closes);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Runs the demo, and answers with the number of connections really still open. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.result.set(null);
    this.view.detectChanges();
    const count = await this.visits().run();
    if (count === null || this.round() !== round) return;
    this.result.set({ guess, count, closes: this.closes() });
  }

  protected readonly leakCode = `constructor() {
  // The connection outlives this component.
  new EventSource('/orders/stream');
}`;

  protected readonly closeCode = `constructor() {
  const source = new EventSource('/orders/stream');
  inject(DestroyRef).onDestroy(() => source.close());
}`;

  // The "Now build it" solution: the source of close-on-leave.ts. build-it.spec.ts runs that file
  // and checks that this is the same code.
  protected readonly solutionCode = `@Component({
  selector: 'app-close-on-leave',
  template: '<p>The connection is open while this page is shown.</p>',
})
export class CloseOnLeave {
  constructor() {
    const source = new EventSource('http://localhost:4300/orders/stream');
    inject(DestroyRef).onDestroy(() => source.close());
  }
}`;
}
