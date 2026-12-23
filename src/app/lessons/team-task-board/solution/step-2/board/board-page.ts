import { Component, computed, inject } from '@angular/core';
import { Column, COLUMNS, Task } from '../shared/task';
import { TaskStore } from '../shared/task-store';
import { TaskColumn } from './task-column';

@Component({
  selector: 'app-board-page',
  imports: [TaskColumn],
  template: `
    <h3>Team task board</h3>
    <div class="columns">
      @for (column of columns(); track column.id) {
        <app-task-column
          [column]="column"
          [tasks]="column.tasks"
          (moved)="move($event.task, $event.column)"
        />
      }
    </div>
  `,
  styles: `
    .columns {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
      align-items: start;
      gap: 12px;
      margin-block: 12px;
    }
  `,
})
export class BoardPage {
  private readonly store = inject(TaskStore);
  protected readonly columns = computed(() =>
    COLUMNS.map((column) => ({
      ...column,
      tasks: this.store.tasks().filter((task) => task.column === column.id),
    })),
  );

  protected move(task: Task, column: Column): void {
    this.store.update({ ...task, column });
  }
}
