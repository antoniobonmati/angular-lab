import { Component, DestroyRef, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { measure, Report } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-one-long-task-freezes',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './one-long-task-freezes.html',
  styleUrls: ['../../lesson/lesson.css', './one-long-task-freezes.css'],
})
export class OneLongTaskFreezes {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly status = viewChild.required<ElementRef<HTMLElement>>('status');
  private destroyed = false;
  private round = 0;

  protected readonly split = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly working = signal('Nothing is running.');
  protected readonly result = signal<(Report & { guess: number; split: boolean }) | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  protected setSplit(split: boolean): void {
    this.round++;
    this.split.set(split);
    this.guess.set(null);
    this.working.set('Nothing is running.');
    this.result.set(null);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = ++this.round;
    const split = this.split();
    this.result.set(null);
    this.working.set('Nothing is running.');
    // Lets the press of the button be drawn before the page stops.
    await new Promise((resolve) => setTimeout(resolve, 100));
    if (this.destroyed || this.round !== round) return;

    const report = await measure(
      split,
      () => this.working.set('Working…'),
      () => this.status().nativeElement.textContent!.includes('Working…'),
    );
    if (this.destroyed || this.round !== round) return;
    this.working.set('The work is done.');
    this.result.set({ ...report, guess, split });
  }

  protected readonly blockCode = `this.status.set('Working…');
setTimeout(() => note('timer'));
Promise.resolve().then(() => note('promise'));
requestAnimationFrame(() => note('frame'));

busy(600); // one task: nothing else can run`;

  protected readonly splitCode = `for (let piece = 0; piece < 12; piece++) {
  busy(50);
  // Ends this task, so whatever is waiting gets its turn.
  await new Promise((resolve) => setTimeout(resolve));
}`;

  // The "Now build it" solution: the source of crunch.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly crunchCode = `const PIECES = 20;

/** Stands in for heavy work: computes for this many milliseconds. */
function work(ms: number): void {
  const end = performance.now() + ms;
  while (performance.now() < end);
}

@Component({
  selector: 'app-crunch',
  template: \`
    <button type="button" [disabled]="running()" (click)="start()">Start</button>
    <button type="button" (click)="clicks.update(add)">Clicked {{ clicks() }} times</button>
    <p role="status">Done {{ done() }} of 20</p>
  \`,
})
export class Crunch {
  readonly running = signal(false);
  readonly done = signal(0);
  readonly clicks = signal(0);
  protected readonly add = (count: number) => count + 1;

  async start(): Promise<void> {
    this.running.set(true);
    for (let piece = 1; piece <= PIECES; piece++) {
      work(50);
      this.done.set(piece);
      // Ends this task: Angular can render, and a click can be handled.
      await new Promise((resolve) => setTimeout(resolve));
    }
    this.running.set(false);
  }
}`;
}
