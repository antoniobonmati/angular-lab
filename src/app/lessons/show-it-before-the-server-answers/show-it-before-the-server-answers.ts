import {
  afterNextRender,
  ApplicationRef,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { ReadingList } from './reading-list';

@Component({
  selector: 'app-show-it-before-the-server-answers',
  imports: [BuildIt, CodeSample, Experiment, ReadingList],
  templateUrl: './show-it-before-the-server-answers.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class ShowItBeforeTheServerAnswers {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly app = inject(ApplicationRef);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required(ReadingList);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('demo');

  /** The demo asks a server, so it is only drawn in the browser. */
  protected readonly ready = signal(false);
  protected readonly optimistic = signal(false);
  protected readonly failing = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number; later: number } | null>(null);
  protected readonly running = signal(false);
  /** A new number draws a new demo, with a new server. */
  protected readonly round = signal(0);

  constructor() {
    afterNextRender(() => this.ready.set(true));
  }

  protected setOptimistic(optimistic: boolean): void {
    this.optimistic.set(optimistic);
    this.reset();
  }

  protected setFailing(failing: boolean): void {
    this.failing.set(failing);
    this.reset();
  }

  private reset(): void {
    this.guess.set(null);
    this.result.set(null);
    this.running.set(false);
    this.round.update((round) => round + 1);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.result.set(null);
    this.round.update((round) => round + 1);
    const round = this.round();
    this.view.detectChanges();
    this.running.set(true);
    // The list has to be here before a book can be marked.
    await this.app.whenStable();
    // A switch or another run has replaced this demo in the meantime.
    if (round !== this.round()) return;
    this.view.detectChanges();

    const stage = this.stage().nativeElement;
    const marked = () => stage.querySelectorAll('[aria-pressed="true"]').length;
    stage.querySelector<HTMLButtonElement>('[aria-label="Read: Dracula"]')!.click();
    this.view.detectChanges();
    const count = marked();
    await Promise.all(this.demo().requests);
    if (round !== this.round()) return;
    this.view.detectChanges();
    this.running.set(false);
    this.result.set({ guess, count, later: marked() });
    this.progress.complete(this.slug());
  }

  protected readonly waitCode = `protected async toggle(book: Book): Promise<void> {
  const changed = { ...book, read: !book.read };
  const saved = await firstValueFrom(
    this.http.put<Book>(\`/api/books/\${book.id}\`, changed),
  );
  this.replace(saved);
}

private replace(book: Book): void {
  this.books.value.update((books) =>
    books.map((other) => (other.id === book.id ? book : other)),
  );
}`;

  protected readonly firstCode = `protected async toggle(book: Book): Promise<void> {
  const changed = { ...book, read: !book.read };
  this.replace(changed); // The screen first.
  try {
    await firstValueFrom(this.http.put(\`/api/books/\${book.id}\`, changed));
  } catch {
    this.replace(book); // Put this one book back.
    this.error.set(\`“\${book.title}” was not saved.\`);
  }
}`;

  // The "Now build it" solution: the source of solution/todos.ts, which build-it.spec.ts runs.
  protected readonly solutionCode = `import { Component, inject, Service, signal } from '@angular/core';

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
  template: \`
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
  \`,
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
      this.error.set(\`“\${todo.title}” was not saved.\`);
    }
    this.saving.delete(todo.title);
  }

  private replace(todo: Todo): void {
    this.todos.update((todos) => todos.map((other) => (other.title === todo.title ? todo : other)));
  }
}`;
}
