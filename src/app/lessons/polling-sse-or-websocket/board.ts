// The component of the solution. It does not change when the way does.
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LIVE } from './live';

// board.ts
@Component({
  selector: 'app-board',
  template: '<p>{{ latest().events }} events so far.</p>',
})
export class Board {
  private readonly live = inject(LIVE);
  readonly latest = toSignal(this.live, { initialValue: { events: 0 } });
}
