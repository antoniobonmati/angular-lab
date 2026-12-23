import { httpResource } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { PlannerStore } from './planner-store';
import { Talk } from './talk';
import { TalkItem } from './talk-item';

@Component({
  selector: 'app-plan-page',
  imports: [TalkItem],
  template: `
    <h4>My plan</h4>
    <p role="status">
      @if (all.isLoading()) {
        Loading…
      } @else if (all.error()) {
        Could not load your plan.
      } @else if (talks().length === 0) {
        Your plan is empty.
      }
    </p>
    <ul>
      @for (talk of talks(); track talk.id) {
        <li>
          <app-talk [talk]="talk">
            <p>Day {{ talk.day }} at {{ talk.start }}</p>
          </app-talk>
        </li>
      }
    </ul>
  `,
  styles: 'li { margin-block: 16px; }',
})
export class PlanPage {
  private readonly store = inject(PlannerStore);
  protected readonly all = httpResource<Talk[]>(() => '/api/talks');
  protected readonly talks = computed(() =>
    this.all.hasValue() ? this.all.value().filter((talk) => this.store.has(talk.id)) : [],
  );
}
