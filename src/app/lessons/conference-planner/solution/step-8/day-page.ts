import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { PlannerStore } from './planner-store';
import { Talk, timeSlot } from './talk';
import { TalkItem } from './talk-item';

@Component({
  selector: 'app-day-page',
  imports: [TalkItem],
  template: `
    <h4>Day {{ day() }}</h4>
    <p class="count">In your plan: {{ store.count() }}</p>
    <p role="status">
      @if (talks.isLoading()) {
        Loading…
      } @else if (talks.error()) {
        Could not load the talks.
      }
    </p>
    <button type="button" (click)="talks.reload()">Load again</button>
    <ul>
      @for (row of rows(); track row.talk.id) {
        <li>
          <app-talk [talk]="row.talk">
            <p>{{ row.time }}</p>
            <label>
              <input
                type="checkbox"
                [attr.aria-label]="'In my plan: ' + row.talk.title"
                [checked]="store.has(row.talk.id)"
                (change)="store.toggle(row.talk.id)"
              />
              In my plan
            </label>
          </app-talk>
        </li>
      }
    </ul>
  `,
  styles: `
    button {
      font: inherit;
      min-height: 44px;
    }

    li {
      margin-block: 16px;
    }

    label {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-height: 44px;
    }
  `,
})
export class DayPage {
  readonly day = input.required({ transform: numberAttribute });
  protected readonly store = inject(PlannerStore);
  // A new day makes a new request, and cancels the one before.
  protected readonly talks = httpResource<Talk[]>(() => `/api/talks?day=${this.day()}`);
  // Built when the talks arrive. The plan can change without writing any of it again.
  protected readonly rows = computed(() => {
    const talks = this.talks.hasValue() ? this.talks.value() : [];
    return talks.map((talk) => ({ talk, time: timeSlot(talk) }));
  });
}
