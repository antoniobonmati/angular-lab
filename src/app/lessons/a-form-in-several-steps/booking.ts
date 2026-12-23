import { Component, signal } from '@angular/core';
import { FieldState, form, FormField, min, required } from '@angular/forms/signals';

@Component({
  selector: 'app-booking',
  imports: [FormField],
  template: `
    <form novalidate (submit)="forward($event)">
      <h2>Step {{ step() }} of 2</h2>

      @if (step() === 1) {
        <label for="booking-name">Your name</label>
        <input
          id="booking-name"
          autocomplete="name"
          [formField]="booking.who.name"
          [attr.aria-invalid]="wrong(booking.who.name())"
          [attr.aria-describedby]="wrong(booking.who.name()) ? 'booking-name-error' : null"
        />
        @if (wrong(booking.who.name())) {
          <p class="error" id="booking-name-error">{{ booking.who.name().errors()[0].message }}</p>
        }
        <button type="submit">Next</button>
      } @else {
        <label for="booking-guests">Guests</label>
        <input
          id="booking-guests"
          type="number"
          [formField]="booking.table.guests"
          [attr.aria-invalid]="wrong(booking.table.guests())"
          [attr.aria-describedby]="wrong(booking.table.guests()) ? 'booking-guests-error' : null"
        />
        @if (wrong(booking.table.guests())) {
          <p class="error" id="booking-guests-error">
            <!-- Half a number, such as “1e”, is an error without a message. -->
            {{ booking.table.guests().errors()[0].message ?? 'Write a number.' }}
          </p>
        }
        <button type="button" class="back" (click)="step.set(1)">Back</button>
        <button type="submit">Book</button>
      }
      <p role="status">{{ done() }}</p>
    </form>
  `,
})
export class Booking {
  protected readonly step = signal(1);
  protected readonly done = signal('');
  private readonly model = signal({ who: { name: '' }, table: { guests: 2 } });
  protected readonly booking = form(this.model, (path) => {
    required(path.who.name, { message: 'Enter your name.' });
    required(path.table.guests, { message: 'Book for at least 1 guest.' });
    min(path.table.guests, 1, { message: 'Book for at least 1 guest.' });
  });

  protected wrong(field: Pick<FieldState<unknown>, 'touched' | 'invalid'>): boolean {
    return field.touched() && field.invalid();
  }

  protected forward(event: Event): void {
    event.preventDefault();
    const part = this.step() === 1 ? this.booking.who : this.booking.table;
    part().markAsTouched();
    if (part().invalid()) {
      part().errorSummary()[0].fieldTree().focusBoundControl();
    } else if (this.step() === 1) {
      this.step.set(2);
    } else {
      const { who, table } = this.model();
      this.done.set(`A table for ${table.guests}, for ${who.name}.`);
    }
  }
}
