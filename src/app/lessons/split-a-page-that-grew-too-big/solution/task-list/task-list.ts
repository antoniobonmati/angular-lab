import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-task-list',
  template: `
    @for (task of tasks(); track task) {
      <button type="button" (click)="done.emit(task)">Done: {{ task }}</button>
    }
  `,
})
export class TaskList {
  readonly tasks = input.required<string[]>();
  readonly done = output<string>();
}
