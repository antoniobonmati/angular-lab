import { computed, Service, signal } from '@angular/core';

@Service()
export class TodoList {
  private readonly todos = signal<readonly { title: string; done: boolean }[]>([]);
  readonly remaining = computed(() => this.todos().filter((todo) => !todo.done).length);

  add(title: string): void {
    this.todos.update((todos) => [...todos, { title, done: false }]);
  }

  finish(title: string): void {
    this.todos.update((todos) =>
      todos.map((todo) => (todo.title === title ? { ...todo, done: true } : todo)),
    );
  }
}
