import { httpResource } from '@angular/common/http';
import { computed, Service } from '@angular/core';
import { Task } from './task';

/** The tasks, and the only code that changes them. */
@Service()
export class TaskStore {
  private readonly server = httpResource<Task[]>(() => '/api/tasks');

  readonly tasks = computed(() => (this.server.hasValue() ? this.server.value() : []));
  readonly loading = this.server.isLoading;
  readonly failed = computed(() => this.server.status() === 'error');

  reload(): void {
    this.server.reload();
  }

  /** Puts the new version of one task where the old one was. Not sent to the server yet. */
  update(task: Task): void {
    this.server.value.update((tasks = []) =>
      tasks.map((other) => (other.id === task.id ? task : other)),
    );
  }
}
