import { Component, inject, Service, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { finalize, interval, map } from 'rxjs';

@Service()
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
  template: `
    <button type="button" (click)="toggle()">{{ shown() ? 'Hide' : 'Show' }}</button>
    @if (shown()) {
      <app-stopwatch />
    }
    <p>Streams stopped: {{ stops.count() }}</p>
  `,
})
export class Watch {
  protected readonly stops = inject(Stops);
  readonly shown = signal(true);

  toggle(): void {
    this.shown.update((shown) => !shown);
  }
}
