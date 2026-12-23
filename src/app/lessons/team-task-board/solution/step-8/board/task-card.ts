import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Column, COLUMNS, Task } from '../shared/task';

/** One task and what can be done with it. */
@Component({
  selector: 'app-task-card',
  imports: [RouterLink],
  template: `
    <p>
      <b>{{ task().title }}</b>
    </p>
    <p>{{ task().person }}</p>
    @if (saving()) {
      <p>Saving…</p>
    }
    <div class="actions">
      @for (column of columns; track column.id) {
        @if (column.id !== task().column) {
          <button
            type="button"
            [attr.aria-label]="'Move to ' + column.name + ': ' + task().title"
            [attr.aria-disabled]="saving() || null"
            (click)="moved.emit(column.id)"
          >
            Move to {{ column.name }}
          </button>
        }
      }
      @if (!saving()) {
        <a
          [routerLink]="['/tasks', task().id]"
          queryParamsHandling="preserve"
          [attr.aria-label]="'Edit: ' + task().title"
        >
          Edit
        </a>
      }
      <button
        type="button"
        [attr.aria-label]="'Delete: ' + task().title"
        [attr.aria-disabled]="saving() || null"
        (click)="deleted.emit()"
      >
        Delete
      </button>
    </div>
  `,
  styles: `
    p {
      margin: 0;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 8px;
    }

    button,
    a {
      min-height: 44px;
      font: inherit;
    }

    a {
      display: inline-flex;
      align-items: center;
      padding-inline: 8px;
    }

    button[aria-disabled='true'] {
      opacity: 0.6;
      cursor: progress;
    }
  `,
})
export class TaskCard {
  readonly task = input.required<Task>();
  readonly saving = input.required<boolean>();
  readonly moved = output<Column>();
  readonly deleted = output();

  protected readonly columns = COLUMNS;
}
