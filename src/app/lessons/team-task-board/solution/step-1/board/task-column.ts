import { Component, input } from '@angular/core';
import { BoardColumn, Task } from '../shared/task';
import { TaskCard } from './task-card';

/** A column of the board, with its cards. */
@Component({
  selector: 'app-task-column',
  imports: [TaskCard],
  template: `
    <h4 [id]="'column-' + column().id">{{ column().name }} ({{ tasks().length }})</h4>
    <ul [attr.aria-labelledby]="'column-' + column().id">
      @for (task of tasks(); track task.id) {
        <li>
          <app-task-card [task]="task" />
        </li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      padding: 12px;
      border: 1px solid;
      border-radius: 12px;
    }

    h4 {
      margin: 0;
    }

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      margin-top: 8px;
      padding: 12px;
      border: 1px solid;
      border-radius: 8px;
      overflow-wrap: anywhere;
    }
  `,
})
export class TaskColumn {
  readonly column = input.required<BoardColumn>();
  readonly tasks = input.required<Task[]>();
}
