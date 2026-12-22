import { Component, signal } from '@angular/core';
import { Stopwatch } from './stopwatch';

@Component({
  selector: 'app-stopwatch-page',
  imports: [Stopwatch],
  template: `
    <button type="button" (click)="shown.set(!shown())">Show or hide</button>
    @if (shown()) {
      <app-stopwatch />
    }
  `,
})
export class StopwatchPage {
  protected readonly shown = signal(false);
}
