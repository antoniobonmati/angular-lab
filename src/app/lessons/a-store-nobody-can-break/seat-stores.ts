// The demo's room of 5 seats, with its signal public and with it private.
import { Service, signal } from '@angular/core';

@Service()
export class OpenSeats {
  readonly total = 5;
  readonly taken = signal(4);

  book(seats: number): void {
    if (this.taken() + seats <= this.total) this.taken.update((taken) => taken + seats);
  }
}

@Service()
export class SafeSeats {
  readonly total = 5;
  private readonly booked = signal(4);
  readonly taken = this.booked.asReadonly();

  book(seats: number): void {
    if (this.booked() + seats <= this.total) this.booked.update((taken) => taken + seats);
  }
}
