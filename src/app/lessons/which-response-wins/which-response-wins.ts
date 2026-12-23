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
import { ASKS, ResourceShelf, SubscribeShelf } from './demo';
import { InDepth } from './in-depth';

const pause = () => new Promise((resolve) => setTimeout(resolve, 100));

@Component({
  selector: 'app-which-response-wins',
  imports: [BuildIt, CodeSample, Experiment, InDepth, ResourceShelf, SubscribeShelf],
  templateUrl: './which-response-wins.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class WhichResponseWins {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly shelf = viewChild.required<SubscribeShelf | ResourceShelf>('shelf');
  private destroyed = false;

  protected readonly useResource = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{
    guess: number;
    position: number;
    resource: boolean;
  } | null>(null);
  /** A new number draws a new shelf, and drops the run of the old one. */
  protected readonly round = signal(0);

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  protected setUseResource(useResource: boolean): void {
    this.useResource.set(useResource);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Asks for the three books, 100 ms apart, and waits until no request is still open. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.result.set(null);
    this.view.detectChanges();
    const shelf = this.shelf();
    const dropped = () => this.destroyed || this.round() !== round;

    for (const { id } of ASKS) {
      shelf.open(id);
      await pause();
      if (dropped()) return;
    }
    // Each request ends with one line: answered or cancelled.
    while (shelf.lines().filter((line) => !line.startsWith('asked')).length < ASKS.length) {
      await pause();
      if (dropped()) return;
    }
    const position = shelf.shown()!.id;
    this.result.set({ guess, position, resource: this.useResource() });
  }

  protected readonly subscribeCode = `open(id: number): void {
  this.http
    .get<Book>(address(id))
    .subscribe((book) => this.book.set(book));
}`;

  protected readonly resourceCode = `private readonly id = signal<number | undefined>(undefined);
private readonly book = httpResource<Book>(() => {
  const id = this.id();
  return id === undefined ? undefined : address(id);
});

open(id: number): void {
  this.id.set(id);
}`;

  // The "Now build it" solution: the source of race.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly raceCode = `/** Stands in for a server: answers after some time, unless it is told to stop. */
function answerAfter(ms: number, answer: string, signal: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(answer), ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

@Component({
  selector: 'app-race',
  template: \`
    <button type="button" (click)="wanted.set('Slow')">Slow</button>
    <button type="button" (click)="wanted.set('Fast')">Fast</button>
    <p role="status">{{ shown() }}</p>
    <p>Cancelled: {{ cancelled() }}</p>
  \`,
})
export class Race {
  readonly wanted = signal<string | undefined>(undefined);
  readonly cancelled = signal(0);

  private readonly answer = resource({
    params: () => this.wanted(),
    loader: ({ params, abortSignal }) => {
      abortSignal.addEventListener('abort', () => this.cancelled.update((n) => n + 1));
      return answerAfter(params === 'Slow' ? 2000 : 300, params, abortSignal);
    },
  });

  protected readonly shown = computed(() => {
    if (this.answer.isLoading()) return 'Loading…';
    return this.answer.hasValue() ? \`\${this.answer.value()} answered.\` : 'Press one.';
  });
}`;
}
