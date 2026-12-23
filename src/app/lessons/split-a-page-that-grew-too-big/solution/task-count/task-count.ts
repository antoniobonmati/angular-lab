import { Component, input } from '@angular/core';

@Component({
  selector: 'app-task-count',
  template: '<p>Left: {{ count() }}</p>',
})
export class TaskCount {
  readonly count = input.required<number>();
}
