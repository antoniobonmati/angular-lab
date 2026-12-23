import { Component, input } from '@angular/core';
import { Task } from '../shared/task';

/** One task. */
@Component({
  selector: 'app-task-card',
  template: `
    <p>
      <b>{{ task().title }}</b>
    </p>
    <p>{{ task().person }}</p>
  `,
  styles: `
    p {
      margin: 0;
    }
  `,
})
export class TaskCard {
  readonly task = input.required<Task>();
}
