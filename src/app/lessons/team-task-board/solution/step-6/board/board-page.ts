import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Column, COLUMNS, Task } from '../shared/task';
import { TaskStore } from '../shared/task-store';
import { PersonFilter } from './person-filter';
import { TaskColumn } from './task-column';

@Component({
  selector: 'app-board-page',
  imports: [PersonFilter, RouterLink, TaskColumn],
  template: `
    <h3>Team task board</h3>
    <p><a class="new" routerLink="/tasks/new" queryParamsHandling="preserve">New task</a></p>
    <app-person-filter [person]="person() ?? ''" />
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
    .new,
    button {
      display: inline-flex;
      align-items: center;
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
  /** From the address: ?person=Ada */
  readonly person = input<string>();

  protected readonly store = inject(TaskStore);
  protected readonly shown = computed(() => {
    const person = this.person();
    return this.store.tasks().filter((task) => !person || task.person === person);
  });
  protected readonly columns = computed(() =>
    COLUMNS.map((column) => ({
      ...column,
      tasks: this.shown().filter((task) => task.column === column.id),
    })),
  );

  protected move(task: Task, column: Column): void {
    void this.store.update({ ...task, column });
  }

  protected remove(task: Task): void {
    void this.store.remove(task);
  }
}
