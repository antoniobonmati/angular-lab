import { Component, computed, inject, input, Service, signal } from '@angular/core';
import { RouterLink, Routes } from '@angular/router';

@Service()
export class Tasks {
  readonly all = signal([
    { id: 1, title: 'Water the plants', done: false },
    { id: 2, title: 'Call Sam', done: false },
  ]);

  finish(id: number): void {
    this.all.update((all) => all.map((task) => (task.id === id ? { ...task, done: true } : task)));
  }
}

@Component({
  selector: 'app-task-list',
  imports: [RouterLink],
  template: `
    <ul>
      @for (task of tasks.all(); track task.id) {
        <li>
          <a [routerLink]="['/tasks', task.id]">{{ task.title }}</a>
          {{ task.done ? '(done)' : '' }}
        </li>
      }
    </ul>
  `,
})
export class TaskList {
  protected readonly tasks = inject(Tasks);
}

@Component({
  selector: 'app-task-page',
  imports: [RouterLink],
  template: `
    <h2>{{ task()?.title }}</h2>
    <button type="button" (click)="tasks.finish(+id())">Done</button>
    <a routerLink="/">Back to the list</a>
  `,
})
export class TaskPage {
  readonly id = input.required<string>();
  protected readonly tasks = inject(Tasks);
  protected readonly task = computed(() => this.tasks.all().find((task) => task.id === +this.id()));
}

export const taskRoutes: Routes = [
  { path: '', component: TaskList },
  { path: 'tasks/:id', component: TaskPage },
];
