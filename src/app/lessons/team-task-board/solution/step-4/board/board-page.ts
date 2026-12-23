import { Component, computed, inject } from '@angular/core';
import { Column, COLUMNS, Task } from '../shared/task';
import { TaskStore } from '../shared/task-store';
import { TaskColumn } from './task-column';

@Component({
  selector: 'app-board-page',
  imports: [TaskColumn],
  template: `
    <h3>Team task board</h3>
    <p role="alert">{{ store.error() }}</p>
    <p role="status">
      @if (store.loading()) {
        Loading…
      } @else if (store.failed()) {
        Could not load the tasks.
      }
    </p>
    @if (store.failed()) {
      <button type="button" (click)="store.reload()">Try again</button>
    } @else if (!store.loading()) {
      <div class="columns">
        @for (column of columns(); track column.id) {
          <app-task-column
            [column]="column"
            [tasks]="column.tasks"
            [saving]="store.saving()"
            (moved)="move($event.task, $event.column)"
            (deleted)="remove($event)"
          />
        }
      </div>
    }
  `,
  styles: `
    button {
      min-height: 44px;
      font: inherit;
    }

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
  protected readonly store = inject(TaskStore);
  protected readonly columns = computed(() =>
    COLUMNS.map((column) => ({
      ...column,
      tasks: this.store.tasks().filter((task) => task.column === column.id),
    })),
  );

  protected move(task: Task, column: Column): void {
    void this.store.update({ ...task, column });
  }

  protected remove(task: Task): void {
    void this.store.remove(task);
  }
}
