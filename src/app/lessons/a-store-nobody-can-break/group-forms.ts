// The demo's group form, as somebody else wrote it for each store.
import { Component, inject } from '@angular/core';
import { OpenSeats, SafeSeats } from './seat-stores';

const VIEW = `
  <p><output>{{ seats.taken() }}</output> of {{ seats.total }} seats taken</p>
  <button type="button" class="btn" (click)="bookGroup()">Book 3 seats for a group</button>
`;

@Component({
  selector: 'app-open-group-form',
  // A new room for every demo.
  providers: [OpenSeats],
  template: VIEW,
})
export class OpenGroupForm {
  readonly seats = inject(OpenSeats);

  bookGroup(): void {
    this.seats.taken.update((taken) => taken + 3);
  }
}

@Component({
  selector: 'app-safe-group-form',
  providers: [SafeSeats],
  template: VIEW,
})
export class SafeGroupForm {
  readonly seats = inject(SafeSeats);

  bookGroup(): void {
    this.seats.book(3);
  }
}
