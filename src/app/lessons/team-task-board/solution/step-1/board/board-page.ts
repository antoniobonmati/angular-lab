import { Component } from '@angular/core';
import { COLUMNS, Task } from '../shared/task';
import { TaskColumn } from './task-column';

@Component({
  selector: 'app-board-page',
  imports: [TaskColumn],
  template: `
    <h3>Team task board</h3>
    <div class="columns">
      @for (column of columns; track column.id) {
        <app-task-column [column]="column" [tasks]="column.tasks" />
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
  private readonly tasks: Task[] = [
    { id: 1, title: 'Paint the fence', person: 'Ada', column: 'todo' },
    { id: 2, title: 'Water the plants', person: 'Ben', column: 'todo' },
    { id: 3, title: 'Fix the door sign', person: 'Cleo', column: 'doing' },
    { id: 4, title: 'Order new chairs', person: 'Ada', column: 'doing' },
    { id: 5, title: 'Sort the post', person: 'Ben', column: 'done' },
  ];
  protected readonly columns = COLUMNS.map((column) => ({
    ...column,
    tasks: this.tasks.filter((task) => task.column === column.id),
  }));
}
