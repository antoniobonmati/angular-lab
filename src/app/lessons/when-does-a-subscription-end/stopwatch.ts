import { Component, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({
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
  template: `
    <button type="button" [attr.aria-expanded]="shown()" (click)="shown.set(!shown())">
      {{ shown() ? 'Hide' : 'Show' }} the stopwatch
    </button>
    @if (shown()) {
      <app-stopwatch />
    }
  `,
})
export class StopwatchPage {
  protected readonly shown = signal(false);
}
