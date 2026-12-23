import { Component, signal } from '@angular/core';
import { TaskCount } from './task-count/task-count';
import { TaskList } from './task-list/task-list';

@Component({
  selector: 'app-root',
  imports: [TaskCount, TaskList],
  templateUrl: './app.html',
})
export class App {
  protected readonly tasks = signal(['Cook', 'Clean']);

  protected finish(done: string) {
    this.tasks.update((tasks) => tasks.filter((task) => task !== done));
  }
}
