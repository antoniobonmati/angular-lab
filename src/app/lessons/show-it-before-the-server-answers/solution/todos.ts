import { Component, inject, Service, signal } from '@angular/core';

interface Todo {
  readonly title: string;
  readonly done: boolean;
}

// Stands for your server: it takes a second, and refuses one of the tasks.
@Service()
export class TodoServer {
  async save(todo: Todo): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (todo.title === 'Call the bank') throw new Error('The server said no');
  }
}

@Component({
  selector: 'app-todos',
  template: `
    <ul>
      @for (todo of todos(); track todo.title) {
        <li>
          <button type="button" [attr.aria-pressed]="todo.done" (click)="toggle(todo)">
            {{ todo.done ? '✓' : '○' }} {{ todo.title }}
          </button>
        </li>
      }
    </ul>
    <p role="alert">{{ error() }}</p>
  `,
})
export class Todos {
  private readonly server = inject(TodoServer);
  private readonly saving = new Set<string>();
  protected readonly error = signal('');
  protected readonly todos = signal<Todo[]>([
    { title: 'Water the plants', done: false },
    { title: 'Call the bank', done: false },
  ]);

  protected async toggle(todo: Todo): Promise<void> {
    if (this.saving.has(todo.title)) return;
    this.saving.add(todo.title);
    this.error.set('');
    const changed = { ...todo, done: !todo.done };
    this.replace(changed);
    try {
      await this.server.save(changed);
    } catch {
      this.replace(todo);
      this.error.set(`“${todo.title}” was not saved.`);
    }
    this.saving.delete(todo.title);
  }

  private replace(todo: Todo): void {
    this.todos.update((todos) => todos.map((other) => (other.title === todo.title ? todo : other)));
  }
}
