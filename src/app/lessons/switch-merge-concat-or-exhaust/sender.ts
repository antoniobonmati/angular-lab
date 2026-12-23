// The demo's Save button. Each press makes a request; one operator decides what happens.
import { Component, DestroyRef, inject, input, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  concatMap,
  exhaustMap,
  lastValueFrom,
  map,
  mergeMap,
  Observable,
  OperatorFunction,
  Subject,
  switchMap,
  take,
  tap,
  timer,
} from 'rxjs';

export const FLATTENINGS = ['mergeMap', 'concatMap', 'switchMap', 'exhaustMap'] as const;
export type Flattening = (typeof FLATTENINGS)[number];

const OPERATORS: Record<
  Flattening,
  (request: (press: number) => Observable<number>) => OperatorFunction<number, number>
> = {
  mergeMap: (request) => mergeMap(request),
  concatMap: (request) => concatMap(request),
  switchMap: (request) => switchMap(request),
  exhaustMap: (request) => exhaustMap(request),
};

@Component({
  selector: 'app-sender',
  template: `
    <button type="button" class="btn" (click)="press()">Save</button>
    <ol aria-label="What happened">
      @for (line of log(); track $index) {
        <li>{{ line }}</li>
      }
    </ol>
  `,
  styleUrl: '../what-is-a-stream/demo-stream.css',
})
export class Sender implements OnInit {
  readonly flattening = input.required<Flattening>();
  /** How many requests have been answered. */
  readonly answers = signal(0);

  protected readonly log = signal<readonly string[]>([]);
  private readonly presses = new Subject<number>();
  private readonly destroyRef = inject(DestroyRef);
  private pressed = 0;

  ngOnInit(): void {
    this.handle(this.presses).subscribe();
  }

  /** Presses Save three times, 0.4 s apart. Resolves when no request is left. */
  play(): Promise<unknown> {
    const threePresses = timer(0, 400).pipe(
      take(3),
      map(() => this.next()),
    );
    return lastValueFrom(this.handle(threePresses), { defaultValue: null });
  }

  protected press(): void {
    this.presses.next(this.next());
  }

  private next(): number {
    this.write(`Press ${++this.pressed}`);
    return this.pressed;
  }

  private handle(presses$: Observable<number>): Observable<number> {
    return presses$.pipe(
      OPERATORS[this.flattening()]((press) => this.request(press)),
      tap((press) => {
        this.write(`Answer ${press}`);
        this.answers.update((answers) => answers + 1);
      }),
      takeUntilDestroyed(this.destroyRef),
    );
  }

  /** A request that takes 0.6 s. */
  private request(press: number): Observable<number> {
    this.write(`Request ${press} starts`);
    return timer(600).pipe(
      map(() => press),
      tap({ unsubscribe: () => this.write(`Request ${press} cancelled`) }),
    );
  }

  private write(line: string): void {
    this.log.update((log) => [...log, line]);
  }
}
