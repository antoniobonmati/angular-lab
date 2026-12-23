import { httpResource } from '@angular/common/http';
import { Component, input, numberAttribute } from '@angular/core';
import { Talk, timeSlot } from './talk';

@Component({
  selector: 'app-day-page',
  template: `
    <h4>Day {{ day() }}</h4>
    <p role="status">
      @if (talks.isLoading()) {
        Loading…
      } @else if (talks.error()) {
        Could not load the talks.
      }
    </p>
    <button type="button" (click)="talks.reload()">Load again</button>
    <ul>
      @for (talk of talks.hasValue() ? talks.value() : []; track talk.id) {
        <li>
          <h5>{{ talk.title }}</h5>
          <p>{{ timeSlot(talk) }}</p>
        </li>
      }
    </ul>
  `,
  styles: 'button { font: inherit; min-height: 44px; } li { margin-block: 16px; }',
})
export class DayPage {
  readonly day = input.required({ transform: numberAttribute });
  // A new day makes a new request, and cancels the one before.
  protected readonly talks = httpResource<Talk[]>(() => `/api/talks?day=${this.day()}`);
  protected readonly timeSlot = timeSlot;
}
