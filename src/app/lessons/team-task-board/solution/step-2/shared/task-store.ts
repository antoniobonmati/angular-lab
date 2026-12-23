import { Service, signal } from '@angular/core';
import { Task } from './task';

/** The tasks, and the only code that changes them. */
@Service()
export class TaskStore {
  private readonly all = signal<Task[]>([
    { id: 1, title: 'Paint the fence', person: 'Ada', column: 'todo' },
    { id: 2, title: 'Water the plants', person: 'Ben', column: 'todo' },
    { id: 3, title: 'Fix the door sign', person: 'Cleo', column: 'doing' },
    { id: 4, title: 'Order new chairs', person: 'Ada', column: 'doing' },
    { id: 5, title: 'Sort the post', person: 'Ben', column: 'done' },
  ]);
  readonly tasks = this.all.asReadonly();

  /** Puts the new version of one task where the old one was. */
  update(task: Task): void {
    this.all.update((tasks) => tasks.map((other) => (other.id === task.id ? task : other)));
  }
}
