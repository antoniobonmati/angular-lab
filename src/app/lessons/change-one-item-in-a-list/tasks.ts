// The demo's to-do list: ticking a task changes it in place, or replaces it.
import { Component, computed, signal } from '@angular/core';

interface Task {
  readonly id: number;
  readonly title: string;
  done: boolean;
}

// A function, so that every demo starts with its own objects.
const tasks = (): Task[] =>
  ['Water the plants', 'Call Ana', 'Buy bread'].map((title, id) => ({ id, title, done: false }));

const VIEW = `
  <p><output>{{ left() }}</output> left</p>
  <ul>
    @for (task of tasks(); track task.id) {
      <li>
        <label>
          <input type="checkbox" [checked]="task.done" (change)="toggle(task)" />
          <span
            >{{ task.title }}
            @if (task.done) {
              <b>(done)</b>
            }
          </span>
        </label>
      </li>
    }
  </ul>
`;

@Component({
  selector: 'app-tasks-changed',
  template: VIEW,
  styleUrl: './tasks.css',
})
export class TasksChangedInPlace {
  readonly tasks = signal(tasks());
  readonly left = computed(() => this.tasks().filter((task) => !task.done).length);

  toggle(task: Task): void {
    this.tasks.update((tasks) => {
      task.done = !task.done;
      return tasks;
    });
  }
}

@Component({
  selector: 'app-tasks-replaced',
  template: VIEW,
  styleUrl: './tasks.css',
})
export class TasksReplaced {
  readonly tasks = signal(tasks());
  readonly left = computed(() => this.tasks().filter((task) => !task.done).length);

  toggle(changed: Task): void {
    this.tasks.update((tasks) =>
      tasks.map((task) => (task.id === changed.id ? { ...task, done: !task.done } : task)),
    );
  }
}
