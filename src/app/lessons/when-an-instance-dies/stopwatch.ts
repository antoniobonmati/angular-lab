import { Component, inject } from '@angular/core';
import { Ticker } from './ticker';

@Component({
  selector: 'app-stopwatch',
  providers: [Ticker],
  template: '<p>{{ ticker.seconds() }} s</p>',
})
export class Stopwatch {
  protected readonly ticker = inject(Ticker);
}
