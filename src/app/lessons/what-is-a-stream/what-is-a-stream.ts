import { ChangeDetectorRef, Component, inject, input, signal, viewChild } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Parcel } from './parcel';

@Component({
  selector: 'app-what-is-a-stream',
  imports: [BuildIt, CodeSample, Experiment, Parcel],
  templateUrl: './what-is-a-stream.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class WhatIsAStream {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required(Parcel);

  protected readonly subscribes = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  protected readonly running = signal(false);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setSubscribes(subscribes: boolean): void {
    this.subscribes.set(subscribes);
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
    await demo.follow(this.subscribes());
    // The switch or another run has replaced this demo in the meantime.
    if (round !== this.round()) return;
    this.running.set(false);
    this.result.set({ guess, count: demo.shown().length });
    this.progress.complete(this.slug());
  }

  protected readonly promiseCode = `const courier = new Subject<string>();

// A Promise settles once.
const update = await firstValueFrom(courier);
this.shown.set([update]);`;

  protected readonly subscribeCode = `const courier = new Subject<string>();

// Runs again for every update.
courier.subscribe((update) =>
  this.shown.update((shown) => [...shown, update]),
);`;

  protected readonly lazyCode = `const request$ = this.http.get<Book[]>('/api/books');
// Nothing has been sent yet.

request$.subscribe((books) => this.books.set(books)); // One request.
request$.subscribe((books) => this.copy.set(books)); // Another one.`;

  protected readonly endCode = `courier.subscribe({
  next: (update) => this.add(update),
  error: () => this.failed.set(true),
  complete: () => this.finished.set(true),
});`;

  // The "Now build it" solution: the source of upload.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly solutionCode = `@Component({
  selector: 'app-upload',
  template: \`
    <button type="button" (click)="upload()">Upload</button>
    <output>{{ percent() }}%</output>
    <p role="status">{{ status() }}</p>
  \`,
})
export class Upload {
  protected readonly percent = signal(0);
  protected readonly status = signal('');
  private readonly destroyRef = inject(DestroyRef);

  protected upload(): void {
    if (this.status() === 'Uploading…') return;
    this.percent.set(0);
    this.status.set('Uploading…');
    // interval() stands for the progress a real upload would report.
    interval(500)
      .pipe(
        take(4),
        map((step) => (step + 1) * 25),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (percent) => this.percent.set(percent),
        complete: () => this.status.set('Done'),
      });
  }
}`;
}
