// The two ways of "The code behind it", as whole components. samples.spec.ts runs them and checks
// that the lesson shows lines of this file.
import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, exhaustMap, firstValueFrom, interval } from 'rxjs';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({ selector: 'app-waiting-poll', template: '{{ shown() }}' })
export class WaitingPoll {
  private readonly http = inject(HttpClient);
  private readonly address = '/api/value';
  private readonly every = 1000;
  private open = true;
  readonly shown = signal('…');

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.open = false));
    this.follow();
  }

  private async follow() {
    while (this.open) {
      try {
        this.shown.set(await firstValueFrom(this.http.get<string>(this.address)));
      } catch {
        // a failed ask must not end the loop: the next one tries again
      }
      await pause(this.every); // the wait starts after the answer, so asks never overlap
    }
  }
}

@Component({ selector: 'app-exhaust-poll', template: '{{ shown() }}' })
export class ExhaustPoll {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private readonly address = '/api/value';
  private readonly every = 1000;
  readonly shown = signal('…');

  constructor() {
    interval(this.every)
      .pipe(
        exhaustMap(() => this.http.get<string>(this.address).pipe(catchError(() => EMPTY))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((value) => this.shown.set(value));
  }
}
