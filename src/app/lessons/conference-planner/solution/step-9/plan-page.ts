import { httpResource } from '@angular/common/http';
import {
  Component,
  computed,
  inject,
  inputBinding,
  outputBinding,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { ConfirmDialog } from './confirm-dialog';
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
    <!-- Not the disabled attribute: the button must keep the focus when the dialog closes. -->
    <button type="button" [attr.aria-disabled]="store.count() === 0" (click)="clear()">
      Clear my plan
    </button>
    <ng-container #dialogs />
  `,
  styles: `
    li {
      margin-block: 16px;
    }

    button {
      font: inherit;
      min-height: 44px;
    }

    [aria-disabled='true'] {
      opacity: 0.5;
    }
  `,
})
export class PlanPage {
  protected readonly store = inject(PlannerStore);
  protected readonly all = httpResource<Talk[]>(() => '/api/talks');
  protected readonly talks = computed(() =>
    this.all.hasValue() ? this.all.value().filter((talk) => this.store.has(talk.id)) : [],
  );

  private readonly dialogs = viewChild.required('dialogs', { read: ViewContainerRef });

  protected clear(): void {
    if (this.store.count() === 0) return;
    const dialog = this.dialogs().createComponent(ConfirmDialog, {
      bindings: [
        inputBinding('question', () => 'Remove every talk from your plan?'),
        outputBinding<boolean>('answered', (yes) => {
          dialog.destroy();
          if (yes) this.store.clear();
        }),
      ],
    });
  }
}
