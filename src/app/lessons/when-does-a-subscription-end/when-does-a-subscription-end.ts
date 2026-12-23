import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { ClockPanels } from './clock';

@Component({
  selector: 'app-when-does-a-subscription-end',
  imports: [BuildIt, CodeSample, Experiment, ClockPanels],
  templateUrl: './when-does-a-subscription-end.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class WhenDoesASubscriptionEnd {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required(ClockPanels);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly ends = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setEnds(ends: boolean): void {
    this.ends.set(ends);
    this.guess.set(null);
    this.result.set(null);
    this.round.update((round) => round + 1);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    // A new demo, drawn at once, so that the page can open and close its panel.
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const button = this.stage().nativeElement.querySelector('button')!;
    for (let press = 0; press < 6; press++) {
      button.click();
      this.view.detectChanges();
    }
    this.result.set({ guess, count: this.demo().listeners() });
    this.progress.complete(this.slug());
  }

  protected readonly leakCode = `export class Panel implements OnInit {
  ngOnInit(): void {
    this.clock.seconds$.subscribe((seconds) => this.seconds.set(seconds));
  }
}`;

  protected readonly endCode = `export class Panel implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.clock.seconds$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((seconds) => this.seconds.set(seconds));
  }
}`;

  protected readonly contextCode = `constructor() {
  // Here and in a field initializer, Angular knows the component.
  this.clock.seconds$.pipe(takeUntilDestroyed()).subscribe();
}`;

  protected readonly orderCode = `this.query$.pipe(
  switchMap((query) => this.watch(query)),
  takeUntilDestroyed(this.destroyRef), // Last, or watch() may keep running.
);`;

  protected readonly asyncCode = `// imports: [AsyncPipe]
// template:
<p>{{ clock.seconds$ | async }} s</p>`;

  // The "Now build it" solution: the source of stopwatch.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly solutionCode = `@Component({
  selector: 'app-stopwatch',
  template: '<p>{{ seconds() }} seconds</p>',
})
export class Stopwatch {
  protected readonly seconds = signal(0);

  constructor() {
    interval(1000)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.seconds.update((seconds) => seconds + 1);
        console.log('tick', this.seconds());
      });
  }
}

@Component({
  selector: 'app-stopwatch-page',
  imports: [Stopwatch],
  template: \`
    <button type="button" [attr.aria-expanded]="shown()" (click)="shown.set(!shown())">
      {{ shown() ? 'Hide' : 'Show' }} the stopwatch
    </button>
    @if (shown()) {
      <app-stopwatch />
    }
  \`,
})
export class StopwatchPage {
  protected readonly shown = signal(false);
}`;
}
