import { HttpClient, httpResource } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { firstValueFrom, map, Observable } from 'rxjs';
import { Task, TaskDraft } from './task';

/** The tasks, and the only code that changes them. */
@Service()
export class TaskStore {
  private readonly http = inject(HttpClient);
  private readonly server = httpResource<Task[]>(() => '/api/tasks');
  private readonly pending = signal<number[]>([]);
  private readonly problem = signal('');
  private lastTemporaryId = 0;

  readonly tasks = computed(() => (this.server.hasValue() ? this.server.value() : []));
  readonly loading = this.server.isLoading;
  readonly failed = computed(() => this.server.status() === 'error');
  /** The ids of the tasks the server has not answered about yet. */
  readonly saving = this.pending.asReadonly();
  /** What the server refused last. */
  readonly error = this.problem.asReadonly();

  reload(): void {
    this.server.reload();
  }

  /** Shows the task at once, under an id of its own until the server gives it one. */
  async add(draft: TaskDraft): Promise<void> {
    const task = { ...draft, id: --this.lastTemporaryId };
    this.change((tasks) => [...tasks, task]);
    try {
      const saved = await this.send(task.id, this.http.post<Task>('/api/tasks', draft));
      // The id changes to the server's. The key does not.
      this.replace(task.id, { ...saved, key: task.id });
    } catch {
      this.change((tasks) => tasks.filter((other) => other.id !== task.id));
      this.problem.set(`“${task.title}” was not added.`);
    }
  }

  /** Shows the change at once. Answers false when the server refused it and it was undone. */
  async update(task: Task): Promise<boolean> {
    const before = this.tasks().find((other) => other.id === task.id);
    // One request for a task at a time, so a late refusal cannot undo a newer change.
    if (!before || this.saving().includes(task.id)) return true;
    this.replace(task.id, task);
    try {
      // The key is for this page only. JSON leaves out what is undefined.
      const body = { ...task, key: undefined };
      await this.send(task.id, this.http.put(`/api/tasks/${task.id}`, body));
      return true;
    } catch {
      this.replace(task.id, before);
      this.problem.set(`The change to “${before.title}” was not saved.`);
      return false;
    }
  }

  /** Takes the task away at once. Answers false when the server refused and it is back. */
  async remove(task: Task): Promise<boolean> {
    if (this.saving().includes(task.id)) return true;
    const place = this.tasks().findIndex((other) => other.id === task.id);
    this.change((tasks) => tasks.filter((other) => other.id !== task.id));
    try {
      await this.send(task.id, this.http.delete(`/api/tasks/${task.id}`));
      return true;
    } catch {
      // Put it back where it was.
      this.change((tasks) => [...tasks.slice(0, place), task, ...tasks.slice(place)]);
      this.problem.set(`“${task.title}” was not deleted.`);
      return false;
    }
  }

  /** The ids of the tasks whose title has these words, as the server finds them. */
  search(words: string): Observable<number[]> {
    return this.http
      .get<Task[]>('/api/tasks', { params: { q: words } })
      .pipe(map((found) => found.map((task) => task.id)));
  }

  private async send<T>(id: number, request: Observable<T>): Promise<T> {
    this.problem.set('');
    this.pending.update((ids) => [...ids, id]);
    try {
      return await firstValueFrom(request);
    } finally {
      this.pending.update((ids) => ids.filter((other) => other !== id));
    }
  }

  private replace(id: number, task: Task): void {
    this.change((tasks) => tasks.map((other) => (other.id === id ? task : other)));
  }

  private change(change: (tasks: Task[]) => Task[]): void {
    this.server.value.update((tasks) => change(tasks ?? []));
  }
}
