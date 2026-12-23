// The files each step writes, as the page shows them. They are those of solution/step-<n>/, which
// build-it.spec.ts compiles, runs and compares with these.
export interface SolutionFile {
  /** Where it goes in the visitor's project. */
  readonly path: string;
  readonly code: string;
  /** The piece of the code to mark. */
  readonly mark?: string;
  /** Only the pieces of the file that this step changes, with "// …" for what stays. */
  readonly part?: true;
}

export const SOLUTIONS: readonly (readonly SolutionFile[])[] = [
  [
    {
      path: 'src/app/shared/task.ts',
      code: `export type Column = 'todo' | 'doing' | 'done';

export interface Task {
  readonly id: number;
  readonly title: string;
  readonly person: string;
  readonly column: Column;
}

export interface BoardColumn {
  readonly id: Column;
  readonly name: string;
}

export const COLUMNS: readonly BoardColumn[] = [
  { id: 'todo', name: 'To do' },
  { id: 'doing', name: 'Doing' },
  { id: 'done', name: 'Done' },
];`,
      mark: `export interface Task`,
    },
    {
      path: 'src/app/board/task-card.ts',
      code: `import { Component, input } from '@angular/core';
import { Task } from '../shared/task';

/** One task. */
@Component({
  selector: 'app-task-card',
  template: \`
    <p>
      <b>{{ task().title }}</b>
    </p>
    <p>{{ task().person }}</p>
  \`,
  styles: \`
    p {
      margin: 0;
    }
  \`,
})
export class TaskCard {
  readonly task = input.required<Task>();
}`,
      mark: `input.required<Task>()`,
    },
    {
      path: 'src/app/board/task-column.ts',
      code: `import { Component, input } from '@angular/core';
import { BoardColumn, Task } from '../shared/task';
import { TaskCard } from './task-card';

/** A column of the board, with its cards. */
@Component({
  selector: 'app-task-column',
  imports: [TaskCard],
  template: \`
    <h4 [id]="'column-' + column().id">{{ column().name }} ({{ tasks().length }})</h4>
    <ul [attr.aria-labelledby]="'column-' + column().id">
      @for (task of tasks(); track task.id) {
        <li>
          <app-task-card [task]="task" />
        </li>
      }
    </ul>
  \`,
  styles: \`
    :host {
      display: block;
      min-width: 0;
      padding: 12px;
      border: 1px solid;
      border-radius: 12px;
    }

    h4 {
      margin: 0;
    }

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      margin-top: 8px;
      padding: 12px;
      border: 1px solid;
      border-radius: 8px;
      overflow-wrap: anywhere;
    }
  \`,
})
export class TaskColumn {
  readonly column = input.required<BoardColumn>();
  readonly tasks = input.required<Task[]>();
}`,
      mark: `<app-task-card [task]="task" />`,
    },
    {
      path: 'src/app/board/board-page.ts',
      code: `import { Component } from '@angular/core';
import { COLUMNS, Task } from '../shared/task';
import { TaskColumn } from './task-column';

@Component({
  selector: 'app-board-page',
  imports: [TaskColumn],
  template: \`
    <h3>Team task board</h3>
    <div class="columns">
      @for (column of columns; track column.id) {
        <app-task-column [column]="column" [tasks]="column.tasks" />
      }
    </div>
  \`,
  styles: \`
    .columns {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
      align-items: start;
      gap: 12px;
      margin-block: 12px;
    }
  \`,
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
}`,
      mark: `<app-task-column`,
    },
    {
      path: 'src/app/app.ts',
      code: `import { Component } from '@angular/core';
import { BoardPage } from './board/board-page';

@Component({
  selector: 'app-root',
  imports: [BoardPage],
  template: '<main><app-board-page /></main>',
})
export class App {}`,
      mark: `imports: [BoardPage]`,
    },
  ],
  [
    {
      path: 'src/app/shared/task-store.ts',
      code: `import { Service, signal } from '@angular/core';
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
}`,
      mark: `this.all.asReadonly()`,
    },
    {
      path: 'src/app/board/task-card.ts',
      code: `import { Component, input, output } from '@angular/core';
import { Column, COLUMNS, Task } from '../shared/task';

/** One task and what can be done with it. */
@Component({
  selector: 'app-task-card',
  template: \`
    <p>
      <b>{{ task().title }}</b>
    </p>
    <p>{{ task().person }}</p>
    <div class="actions">
      @for (column of columns; track column.id) {
        @if (column.id !== task().column) {
          <button
            type="button"
            [attr.aria-label]="'Move to ' + column.name + ': ' + task().title"
            (click)="moved.emit(column.id)"
          >
            Move to {{ column.name }}
          </button>
        }
      }
    </div>
  \`,
  styles: \`
    p {
      margin: 0;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 8px;
    }

    button {
      min-height: 44px;
      font: inherit;
    }
  \`,
})
export class TaskCard {
  readonly task = input.required<Task>();
  readonly moved = output<Column>();

  protected readonly columns = COLUMNS;
}`,
      mark: `(click)="moved.emit(column.id)"`,
    },
    {
      path: 'src/app/board/task-column.ts',
      code: `import { Component, input, output } from '@angular/core';
import { BoardColumn, Column, Task } from '../shared/task';
import { TaskCard } from './task-card';

/** A column of the board, with its cards. */
@Component({
  selector: 'app-task-column',
  imports: [TaskCard],
  template: \`
    <h4 [id]="'column-' + column().id">{{ column().name }} ({{ tasks().length }})</h4>
    <ul [attr.aria-labelledby]="'column-' + column().id">
      @for (task of tasks(); track task.id) {
        <li>
          <app-task-card [task]="task" (moved)="moved.emit({ task, column: $event })" />
        </li>
      }
    </ul>
  \`,
  styles: \`
    :host {
      display: block;
      min-width: 0;
      padding: 12px;
      border: 1px solid;
      border-radius: 12px;
    }

    h4 {
      margin: 0;
    }

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      margin-top: 8px;
      padding: 12px;
      border: 1px solid;
      border-radius: 8px;
      overflow-wrap: anywhere;
    }
  \`,
})
export class TaskColumn {
  readonly column = input.required<BoardColumn>();
  readonly tasks = input.required<Task[]>();
  readonly moved = output<{ task: Task; column: Column }>();
}`,
      mark: `output<{ task: Task; column: Column }>()`,
    },
    {
      path: 'src/app/board/board-page.ts',
      code: `import { Component, computed, inject } from '@angular/core';
import { Column, COLUMNS, Task } from '../shared/task';
import { TaskStore } from '../shared/task-store';
import { TaskColumn } from './task-column';

@Component({
  selector: 'app-board-page',
  imports: [TaskColumn],
  template: \`
    <h3>Team task board</h3>
    <div class="columns">
      @for (column of columns(); track column.id) {
        <app-task-column
          [column]="column"
          [tasks]="column.tasks"
          (moved)="move($event.task, $event.column)"
        />
      }
    </div>
  \`,
  styles: \`
    .columns {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
      align-items: start;
      gap: 12px;
      margin-block: 12px;
    }
  \`,
})
export class BoardPage {
  private readonly store = inject(TaskStore);
  protected readonly columns = computed(() =>
    COLUMNS.map((column) => ({
      ...column,
      tasks: this.store.tasks().filter((task) => task.column === column.id),
    })),
  );

  protected move(task: Task, column: Column): void {
    this.store.update({ ...task, column });
  }
}`,
      mark: `computed(() =>`,
    },
  ],
  [
    {
      path: 'src/app/practice-server.ts',
      code: `// A stand-in for a real server: it keeps the tasks in memory and answers a moment later.
// A real app has no file like this. Reloading the page starts again with these tasks.
import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { map, mergeMap, throwError, timer } from 'rxjs';
import { Task } from './shared/task';

/** Set this to true to watch the app undo a change that the server refuses. */
const REFUSE_CHANGES = false;

export function practiceServer(refuses = () => REFUSE_CHANGES): HttpInterceptorFn {
  let tasks: Task[] = [
    { id: 1, title: 'Paint the fence', person: 'Ada', column: 'todo' },
    { id: 2, title: 'Water the plants', person: 'Ben', column: 'todo' },
    { id: 3, title: 'Fix the door sign', person: 'Cleo', column: 'doing' },
    { id: 4, title: 'Order new chairs', person: 'Ada', column: 'doing' },
    { id: 5, title: 'Sort the post', person: 'Ben', column: 'done' },
  ];
  let lastId = tasks.length;

  return (request, next) => {
    if (!request.url.startsWith('/api/')) return next(request);

    const answer = (status: number, body: unknown = null) =>
      timer(600).pipe(map(() => new HttpResponse({ status, body })));
    const fail = (status: number) =>
      timer(600).pipe(
        mergeMap(() => throwError(() => new HttpErrorResponse({ status, url: request.url }))),
      );

    // "/api/tasks/3" asks about the task 3.
    const [, , collection, id] = request.url.split('/');
    if (collection !== 'tasks') return fail(404);

    if (request.method === 'GET') {
      const words = (request.params.get('q') ?? '').toLowerCase();
      return answer(
        200,
        tasks.filter((task) => task.title.toLowerCase().includes(words)),
      );
    }
    if (refuses()) return fail(500);

    if (request.method === 'POST') {
      const task = { ...(request.body as Task), id: ++lastId };
      tasks = [...tasks, task];
      return answer(201, task);
    }
    if (!tasks.some((task) => task.id === Number(id))) return fail(404);
    if (request.method === 'DELETE') {
      tasks = tasks.filter((task) => task.id !== Number(id));
      return answer(204);
    }
    const changed = { ...(request.body as Task), id: Number(id) };
    tasks = tasks.map((task) => (task.id === changed.id ? changed : task));
    return answer(200, changed);
  };
}`,
      mark: `const REFUSE_CHANGES = false;`,
    },
    {
      path: 'src/app/shared/task-store.ts',
      code: `import { httpResource } from '@angular/common/http';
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
}`,
      mark: `httpResource<Task[]>`,
    },
    {
      path: 'src/app/board/board-page.ts',
      code: `import { Component, computed, inject } from '@angular/core';
import { Column, COLUMNS, Task } from '../shared/task';
import { TaskStore } from '../shared/task-store';
import { TaskColumn } from './task-column';

@Component({
  selector: 'app-board-page',
  imports: [TaskColumn],
  template: \`
    <h3>Team task board</h3>
    <p role="status">
      @if (store.loading()) {
        Loading…
      } @else if (store.failed()) {
        Could not load the tasks.
      }
    </p>
    @if (store.failed()) {
      <button type="button" (click)="store.reload()">Try again</button>
    } @else if (!store.loading()) {
      <div class="columns">
        @for (column of columns(); track column.id) {
          <app-task-column
            [column]="column"
            [tasks]="column.tasks"
            (moved)="move($event.task, $event.column)"
          />
        }
      </div>
    }
  \`,
  styles: \`
    button {
      min-height: 44px;
      font: inherit;
    }

    .columns {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
      align-items: start;
      gap: 12px;
      margin-block: 12px;
    }
  \`,
})
export class BoardPage {
  protected readonly store = inject(TaskStore);
  protected readonly columns = computed(() =>
    COLUMNS.map((column) => ({
      ...column,
      tasks: this.store.tasks().filter((task) => task.column === column.id),
    })),
  );

  protected move(task: Task, column: Column): void {
    this.store.update({ ...task, column });
  }
}`,
      mark: `store.loading()`,
    },
    {
      path: 'src/app/app.config.ts',
      code: `import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { practiceServer } from './practice-server';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // The practice server stands in for a real one. Take it out when you have a real one.
    provideHttpClient(withInterceptors([practiceServer()])),
  ],
};`,
      mark: `withInterceptors([practiceServer()])`,
    },
  ],
  [
    {
      path: 'src/app/shared/task-store.ts',
      code: `import { HttpClient, httpResource } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { Task } from './task';

/** The tasks, and the only code that changes them. */
@Service()
export class TaskStore {
  private readonly http = inject(HttpClient);
  private readonly server = httpResource<Task[]>(() => '/api/tasks');
  private readonly pending = signal<number[]>([]);
  private readonly problem = signal('');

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

  /** Shows the change at once. Answers false when the server refused it and it was undone. */
  async update(task: Task): Promise<boolean> {
    const before = this.tasks().find((other) => other.id === task.id);
    // One request for a task at a time, so a late refusal cannot undo a newer change.
    if (!before || this.saving().includes(task.id)) return true;
    this.replace(task.id, task);
    try {
      await this.send(task.id, this.http.put(\`/api/tasks/\${task.id}\`, task));
      return true;
    } catch {
      this.replace(task.id, before);
      this.problem.set(\`The change to “\${before.title}” was not saved.\`);
      return false;
    }
  }

  /** Takes the task away at once. Answers false when the server refused and it is back. */
  async remove(task: Task): Promise<boolean> {
    if (this.saving().includes(task.id)) return true;
    const place = this.tasks().findIndex((other) => other.id === task.id);
    this.change((tasks) => tasks.filter((other) => other.id !== task.id));
    try {
      await this.send(task.id, this.http.delete(\`/api/tasks/\${task.id}\`));
      return true;
    } catch {
      // Put it back where it was.
      this.change((tasks) => [...tasks.slice(0, place), task, ...tasks.slice(place)]);
      this.problem.set(\`“\${task.title}” was not deleted.\`);
      return false;
    }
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
}`,
      mark: `this.replace(task.id, before);`,
    },
    {
      path: 'src/app/board/task-card.ts',
      code: `import { Component, input, output } from '@angular/core';
import { Column, COLUMNS, Task } from '../shared/task';

/** One task and what can be done with it. */
@Component({
  selector: 'app-task-card',
  template: \`
    <p>
      <b>{{ task().title }}</b>
    </p>
    <p>{{ task().person }}</p>
    @if (saving()) {
      <p>Saving…</p>
    }
    <div class="actions">
      @for (column of columns; track column.id) {
        @if (column.id !== task().column) {
          <button
            type="button"
            [attr.aria-label]="'Move to ' + column.name + ': ' + task().title"
            [attr.aria-disabled]="saving() || null"
            (click)="moved.emit(column.id)"
          >
            Move to {{ column.name }}
          </button>
        }
      }
      <button
        type="button"
        [attr.aria-label]="'Delete: ' + task().title"
        [attr.aria-disabled]="saving() || null"
        (click)="deleted.emit()"
      >
        Delete
      </button>
    </div>
  \`,
  styles: \`
    p {
      margin: 0;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 8px;
    }

    button {
      min-height: 44px;
      font: inherit;
    }

    button[aria-disabled='true'] {
      opacity: 0.6;
      cursor: progress;
    }
  \`,
})
export class TaskCard {
  readonly task = input.required<Task>();
  readonly saving = input.required<boolean>();
  readonly moved = output<Column>();
  readonly deleted = output();

  protected readonly columns = COLUMNS;
}`,
      mark: `[attr.aria-disabled]="saving() || null"`,
    },
    {
      path: 'src/app/board/task-column.ts',
      code: `        <li>
          <app-task-card
            [task]="task"
            [saving]="saving().includes(task.id)"
            (moved)="moved.emit({ task, column: $event })"
            (deleted)="deleted.emit(task)"
          />
        </li>
// …
  readonly column = input.required<BoardColumn>();
  readonly tasks = input.required<Task[]>();
  readonly saving = input.required<readonly number[]>();
  readonly moved = output<{ task: Task; column: Column }>();
  readonly deleted = output<Task>();`,
      mark: `(deleted)="deleted.emit(task)"`,
      part: true,
    },
    {
      path: 'src/app/board/board-page.ts',
      code: `    <h3>Team task board</h3>
    <p role="alert">{{ store.error() }}</p>
    <p role="status">
      @if (store.loading()) {
        Loading…
      } @else if (store.failed()) {
        Could not load the tasks.
      }
    </p>
    @if (store.failed()) {
      <button type="button" (click)="store.reload()">Try again</button>
    } @else if (!store.loading()) {
      <div class="columns">
        @for (column of columns(); track column.id) {
          <app-task-column
            [column]="column"
            [tasks]="column.tasks"
            [saving]="store.saving()"
            (moved)="move($event.task, $event.column)"
            (deleted)="remove($event)"
          />
        }
      </div>
    }
  \`,
// …
  protected move(task: Task, column: Column): void {
    void this.store.update({ ...task, column });
  }

  protected remove(task: Task): void {
    void this.store.remove(task);
  }
}`,
      mark: `role="alert"`,
      part: true,
    },
  ],
  [
    {
      path: 'src/app/shared/task.ts',
      code: `export type Column = 'todo' | 'doing' | 'done';

export interface Task {
  readonly id: number;
  readonly title: string;
  readonly person: string;
  readonly column: Column;
}

export interface BoardColumn {
  readonly id: Column;
  readonly name: string;
}

export const COLUMNS: readonly BoardColumn[] = [
  { id: 'todo', name: 'To do' },
  { id: 'doing', name: 'Doing' },
  { id: 'done', name: 'Done' },
];

// Made-up names: there are no accounts.
export const PEOPLE = ['Ada', 'Ben', 'Cleo'];`,
      mark: `PEOPLE`,
    },
    {
      path: 'src/app/board/person-filter.ts',
      code: `import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PEOPLE } from '../shared/task';

/** Links that choose whose tasks are shown: the choice lives in the address. */
@Component({
  selector: 'app-person-filter',
  imports: [RouterLink],
  template: \`
    <nav aria-label="Whose tasks">
      @for (name of names; track name) {
        <a
          [routerLink]="[]"
          [queryParams]="{ person: name || null }"
          queryParamsHandling="merge"
          [attr.aria-current]="person() === name ? 'true' : null"
        >
          {{ name || 'Everyone' }}
        </a>
      }
    </nav>
  \`,
  styles: \`
    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding-inline: 12px;
      border: 1px solid;
      border-radius: 8px;
    }

    a[aria-current] {
      border-width: 3px;
      font-weight: 700;
    }
  \`,
})
export class PersonFilter {
  /** The chosen name, or '' for everyone. */
  readonly person = input.required<string>();

  protected readonly names = ['', ...PEOPLE];
}`,
      mark: `[queryParams]="{ person: name || null }"`,
    },
    {
      path: 'src/app/board/board-page.ts',
      code: `import { Component, computed, inject, input } from '@angular/core';
import { Column, COLUMNS, Task } from '../shared/task';
import { TaskStore } from '../shared/task-store';
import { PersonFilter } from './person-filter';
import { TaskColumn } from './task-column';
// …
  imports: [PersonFilter, TaskColumn],
  template: \`
    <h3>Team task board</h3>
    <app-person-filter [person]="person() ?? ''" />
// …
export class BoardPage {
  /** From the address: ?person=Ada */
  readonly person = input<string>();

  protected readonly store = inject(TaskStore);
  protected readonly shown = computed(() => {
    const person = this.person();
    return this.store.tasks().filter((task) => !person || task.person === person);
  });
  protected readonly columns = computed(() =>
    COLUMNS.map((column) => ({
      ...column,
      tasks: this.shown().filter((task) => task.column === column.id),
    })),
  );`,
      mark: `readonly person = input<string>();`,
      part: true,
    },
    {
      path: 'src/app/app.ts',
      code: `import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<main><router-outlet /></main>',
})
export class App {}`,
      mark: `<router-outlet />`,
    },
    {
      path: 'src/app/app.routes.ts',
      code: `import { Routes } from '@angular/router';
import { BoardPage } from './board/board-page';

export const routes: Routes = [{ path: '', component: BoardPage }];`,
      mark: `component: BoardPage`,
    },
    {
      path: 'src/app/app.config.ts',
      code: `import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { practiceServer } from './practice-server';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    // The practice server stands in for a real one. Take it out when you have a real one.
    provideHttpClient(withInterceptors([practiceServer()])),
  ],
};`,
      mark: `withComponentInputBinding()`,
    },
  ],
  [
    {
      path: 'src/app/shared/task.ts',
      code: `export type Column = 'todo' | 'doing' | 'done';

/** What the form fills in. */
export interface TaskDraft {
  readonly title: string;
  readonly person: string;
  readonly column: Column;
}

/** A task of the board: the server gives it its id. */
export interface Task extends TaskDraft {
  readonly id: number;
  /** A task added here keeps its first id as its key: a list that tracks it does not redraw. */
  readonly key?: number;
}

export interface BoardColumn {
  readonly id: Column;
  readonly name: string;
}

export const COLUMNS: readonly BoardColumn[] = [
  { id: 'todo', name: 'To do' },
  { id: 'doing', name: 'Doing' },
  { id: 'done', name: 'Done' },
];

// Made-up names: there are no accounts.
export const PEOPLE = ['Ada', 'Ben', 'Cleo'];`,
      mark: `interface TaskDraft`,
    },
    {
      path: 'src/app/shared/task-store.ts',
      code: `import { Task, TaskDraft } from './task';
// …
  private readonly problem = signal('');
  private lastTemporaryId = 0;
// …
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
      this.problem.set(\`“\${task.title}” was not added.\`);
    }
  }
// …
      // The key is for this page only. JSON leaves out what is undefined.
      const body = { ...task, key: undefined };
      await this.send(task.id, this.http.put(\`/api/tasks/\${task.id}\`, body));`,
      mark: `async add(draft: TaskDraft)`,
      part: true,
    },
    {
      path: 'src/app/board/task-card.ts',
      code: `import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Column, COLUMNS, Task } from '../shared/task';

/** One task and what can be done with it. */
@Component({
  selector: 'app-task-card',
  imports: [RouterLink],
  template: \`
    <p>
      <b>{{ task().title }}</b>
    </p>
    <p>{{ task().person }}</p>
    @if (saving()) {
      <p>Saving…</p>
    }
    <div class="actions">
      @for (column of columns; track column.id) {
        @if (column.id !== task().column) {
          <button
            type="button"
            [attr.aria-label]="'Move to ' + column.name + ': ' + task().title"
            [attr.aria-disabled]="saving() || null"
            (click)="moved.emit(column.id)"
          >
            Move to {{ column.name }}
          </button>
        }
      }
      @if (!saving()) {
        <a
          [routerLink]="['/tasks', task().id]"
          queryParamsHandling="preserve"
          [attr.aria-label]="'Edit: ' + task().title"
        >
          Edit
        </a>
      }
      <button
        type="button"
        [attr.aria-label]="'Delete: ' + task().title"
        [attr.aria-disabled]="saving() || null"
        (click)="deleted.emit()"
      >
        Delete
      </button>
    </div>
  \`,
  styles: \`
    p {
      margin: 0;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 8px;
    }

    button,
    a {
      min-height: 44px;
      font: inherit;
    }

    a {
      display: inline-flex;
      align-items: center;
      padding-inline: 8px;
    }

    button[aria-disabled='true'] {
      opacity: 0.6;
      cursor: progress;
    }
  \`,
})
export class TaskCard {
  readonly task = input.required<Task>();
  readonly saving = input.required<boolean>();
  readonly moved = output<Column>();
  readonly deleted = output();

  protected readonly columns = COLUMNS;
}`,
      mark: `[routerLink]="['/tasks', task().id]"`,
    },
    {
      path: 'src/app/board/task-column.ts',
      code: `    <ul [attr.aria-labelledby]="'column-' + column().id">
      @for (task of tasks(); track task.key ?? task.id) {
        <li>`,
      mark: 'track task.key ?? task.id',
      part: true,
    },
    {
      path: 'src/app/board/board-page.ts',
      code: `import { RouterLink } from '@angular/router';
// …
  imports: [PersonFilter, RouterLink, TaskColumn],
  template: \`
    <h3>Team task board</h3>
    <p><a class="new" routerLink="/tasks/new" queryParamsHandling="preserve">New task</a></p>
// …
    .new,
    button {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      font: inherit;
    }`,
      mark: `routerLink="/tasks/new"`,
      part: true,
    },
    {
      path: 'src/app/task-form/task-form-page.ts',
      code: `import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { COLUMNS, PEOPLE, TaskDraft } from '../shared/task';
import { TaskStore } from '../shared/task-store';

/** The form for a new task, or for the task whose id is in the address. */
@Component({
  selector: 'app-task-form-page',
  imports: [FormField, FormRoot, RouterLink],
  template: \`
    <h3>{{ id() ? 'Edit task' : 'New task' }}</h3>
    @if (store.loading()) {
      <p role="status">Loading…</p>
    } @else if (store.failed()) {
      <p role="status">Could not load the tasks.</p>
    } @else if (id() && !task()) {
      <p>There is no such task.</p>
    } @else if (task() && store.saving().includes(task()!.id)) {
      <p role="status">Saving the last change…</p>
    } @else {
      <form [formRoot]="fields">
        <label for="title">Title</label>
        <input
          id="title"
          autocomplete="off"
          [formField]="fields.title"
          [attr.aria-invalid]="titleWrong()"
          [attr.aria-describedby]="titleWrong() ? 'title-error' : null"
        />
        @if (titleWrong()) {
          <p id="title-error">{{ fields.title().errors()[0].message }}</p>
        }
        <label for="person">Person</label>
        <select
          id="person"
          [formField]="fields.person"
          [attr.aria-invalid]="personWrong()"
          [attr.aria-describedby]="personWrong() ? 'person-error' : null"
        >
          <option value="">Choose one</option>
          @for (name of people; track name) {
            <option [value]="name">{{ name }}</option>
          }
        </select>
        @if (personWrong()) {
          <p id="person-error">{{ fields.person().errors()[0].message }}</p>
        }
        <label for="column">Column</label>
        <select id="column" [formField]="fields.column">
          @for (column of columns; track column.id) {
            <option [value]="column.id">{{ column.name }}</option>
          }
        </select>
        <button type="submit">Save</button>
      </form>
    }
    <p><a routerLink="/" queryParamsHandling="preserve">Back to the board</a></p>
  \`,
  styles: \`
    label,
    button {
      display: block;
      margin-top: 12px;
    }

    input,
    select,
    button {
      box-sizing: border-box;
      max-width: 100%;
      min-height: 44px;
      font: inherit;
    }

    a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
    }
  \`,
})
export class TaskFormPage {
  /** From the address: tasks/3. A new task has none. */
  readonly id = input<string>();

  protected readonly store = inject(TaskStore);
  private readonly router = inject(Router);
  protected readonly people = PEOPLE;
  protected readonly columns = COLUMNS;
  protected readonly task = computed(() =>
    this.store.tasks().find((task) => String(task.id) === this.id()),
  );

  // Filled from the task, and filled again only when it is another task.
  private readonly draft = linkedSignal<number | undefined, TaskDraft>({
    source: () => this.task()?.id,
    computation: () => {
      const task = this.task();
      if (!task) return { title: '', person: '', column: 'todo' };
      return { title: task.title, person: task.person, column: task.column };
    },
  });

  protected readonly fields = form(
    this.draft,
    (path) => {
      required(path.title, { message: 'Enter a title.' });
      required(path.person, { message: 'Choose a person.' });
    },
    {
      submission: {
        action: async (field) => {
          const task = this.task();
          const draft = field().value();
          // Saved, so nothing is unsaved: leaving asks no question.
          field().reset();
          // Not awaited: the board shows it before the server answers.
          void (task ? this.store.update({ ...task, ...draft }) : this.store.add(draft));
          await this.router.navigate(['/']);
        },
        onInvalid: (field) => field().errorSummary()[0].fieldTree().focusBoundControl(),
      },
    },
  );

  protected readonly titleWrong = computed(
    () => this.fields.title().touched() && this.fields.title().invalid(),
  );
  protected readonly personWrong = computed(
    () => this.fields.person().touched() && this.fields.person().invalid(),
  );

  canLeave(): boolean {
    return !this.fields().dirty() || confirm('Leave without saving?');
  }
}`,
      mark: `canLeave(): boolean`,
    },
    {
      path: 'src/app/app.routes.ts',
      code: `import { Routes } from '@angular/router';
import { BoardPage } from './board/board-page';
import type { TaskFormPage } from './task-form/task-form-page';

// The form is loaded when somebody first opens it.
const taskForm = () => import('./task-form/task-form-page').then((m) => m.TaskFormPage);
const askBeforeLeaving = (page: TaskFormPage) => page.canLeave();

export const routes: Routes = [
  { path: '', component: BoardPage },
  { path: 'tasks/new', loadComponent: taskForm, canDeactivate: [askBeforeLeaving] },
  { path: 'tasks/:id', loadComponent: taskForm, canDeactivate: [askBeforeLeaving] },
];`,
      mark: `canDeactivate: [askBeforeLeaving]`,
    },
  ],
  [
    {
      path: 'src/app/shared/task-store.ts',
      code: `import { firstValueFrom, map, Observable } from 'rxjs';
// …
  /** The ids of the tasks whose title has these words, as the server finds them. */
  search(words: string): Observable<number[]> {
    return this.http
      .get<Task[]>('/api/tasks', { params: { q: words } })
      .pipe(map((found) => found.map((task) => task.id)));
  }`,
      mark: `search(words: string)`,
      part: true,
    },
    {
      path: 'src/app/board/search-box.ts',
      code: `import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';

/** Writes what is typed into the address, where the board reads it. */
@Component({
  selector: 'app-search-box',
  template: \`
    <label for="search">Search the titles</label>
    <input
      #box
      id="search"
      type="search"
      autocomplete="off"
      [value]="words()"
      (input)="search(box.value)"
    />
  \`,
  styles: \`
    label {
      display: block;
    }

    input {
      box-sizing: border-box;
      width: min(100%, 20rem);
      min-height: 44px;
      font: inherit;
    }
  \`,
})
export class SearchBox {
  readonly words = input.required<string>();
  private readonly router = inject(Router);

  protected search(words: string): void {
    void this.router.navigate([], {
      queryParams: { q: words || null },
      queryParamsHandling: 'merge',
      // One history entry for the whole search, not one for each letter.
      replaceUrl: true,
    });
  }
}`,
      mark: `replaceUrl: true`,
    },
    {
      path: 'src/app/board/board-page.ts',
      code: `import { Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, debounceTime, map, of, switchMap } from 'rxjs';
import { Column, COLUMNS, Task } from '../shared/task';
import { TaskStore } from '../shared/task-store';
import { PersonFilter } from './person-filter';
import { SearchBox } from './search-box';
import { TaskColumn } from './task-column';

/** What the server found for some words. No ids means no search: every task is shown. */
interface Found {
  readonly words: string;
  readonly ids: number[] | null;
  readonly failed?: boolean;
}

@Component({
// …
  imports: [PersonFilter, RouterLink, SearchBox, TaskColumn],
  template: \`
    <h3>Team task board</h3>
    <p><a class="new" routerLink="/tasks/new" queryParamsHandling="preserve">New task</a></p>
    <app-person-filter [person]="person() ?? ''" />
    <app-search-box [words]="q() ?? ''" />
    <p role="alert">{{ store.error() }}</p>
    <p role="status">
      @if (store.loading()) {
        Loading…
      } @else if (store.failed()) {
        Could not load the tasks.
      } @else if (searching()) {
        Searching…
      } @else if (found().failed) {
        Could not search.
      } @else if (q() && !shown().length) {
        No task matches.
// …
    app-search-box {
      display: block;
      margin-top: 12px;
    }
// …
  /** From the address: ?person=Ada&q=fence */
  readonly person = input<string>();
  readonly q = input<string>();

  protected readonly store = inject(TaskStore);
  // The words as a stream: wait for a pause, then ask. switchMap drops the answer to older words.
  protected readonly found = toSignal(
    toObservable(this.q).pipe(
      debounceTime(300),
      switchMap((words = '') => {
        if (!words) return of<Found>({ words, ids: null });
        return this.store.search(words).pipe(
          map((ids): Found => ({ words, ids })),
          catchError(() => of<Found>({ words, ids: null, failed: true })),
        );
      }),
    ),
    { initialValue: { words: '', ids: null } as Found },
  );
  protected readonly searching = computed(() => (this.q() ?? '') !== this.found().words);

  protected readonly shown = computed(() => {
    const person = this.person();
    const { ids } = this.found();
    return this.store
      .tasks()
      .filter((task) => (!person || task.person === person) && (!ids || ids.includes(task.id)));
  });`,
      mark: `switchMap((words`,
      part: true,
    },
  ],
  [
    {
      path: 'src/app/board/task-column.ts',
      code: `    <h4 [id]="'column-' + column().id" tabindex="-1">{{ column().name }} ({{ tasks().length }})</h4>
    <ul [attr.aria-labelledby]="'column-' + column().id">
      @for (task of tasks(); track task.key ?? task.id) {
        <li [id]="'task-' + task.id" tabindex="-1" animate.enter="enter">
// …
    li.enter {
      animation: enter 0.25s ease-out;
    }

    @keyframes enter {
      from {
        opacity: 0;
        translate: 0 8px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      li.enter {
        animation: none;
      }
    }`,
      mark: `animate.enter="enter"`,
      part: true,
    },
    {
      path: 'src/app/board/board-page.ts',
      code: `import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
// …
    <h3 tabindex="-1">Team task board</h3>
// …
    @if (store.failed()) {
      <button type="button" (click)="retry()">Try again</button>
    } @else if (!store.loading()) {
      <div class="columns">
        @for (column of columns(); track column.id) {
          <app-task-column
            [column]="column"
            [tasks]="column.tasks"
            [saving]="store.saving()"
            (moved)="move($event.task, $event.column)"
            (deleted)="remove($event)"
          />
        }
      </div>
    }
    <p role="status">{{ announcement() }}</p>
// …
  protected readonly store = inject(TaskStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  protected readonly announcement = signal('');
// …
  constructor() {
    // Coming from another page, not opening the app: start reading at the heading.
    if (inject(Router).navigated) this.focus('h3');
  }

  protected async move(task: Task, column: Column): Promise<void> {
    if (this.store.saving().includes(task.id)) return;
    const name = COLUMNS.find((other) => other.id === column)!.name;
    this.announcement.set(\`“\${task.title}” moved to \${name}.\`);
    // The card is drawn anew in the other column: the keyboard goes with it.
    this.focus(\`#task-\${task.id}\`);
    if (await this.store.update({ ...task, column })) return;
    this.announcement.set('');
    // Refused, so the card goes back. Follow it, unless the keyboard has moved on.
    const card = this.host.querySelector(\`#task-\${task.id}\`);
    if (card?.contains(card.ownerDocument.activeElement)) this.focus(\`#task-\${task.id}\`);
  }

  protected async remove(task: Task): Promise<void> {
    if (this.store.saving().includes(task.id)) return;
    this.announcement.set(\`“\${task.title}” deleted.\`);
    this.focus(\`#column-\${task.column}\`);
    if (!(await this.store.remove(task))) this.announcement.set('');
  }

  protected retry(): void {
    this.store.reload();
    // The button goes away, so the keyboard needs somewhere to be.
    this.focus('h3');
  }

  /** Moves the keyboard there, once the page is drawn again. */
  private focus(selector: string): void {
    afterNextRender(() => this.host.querySelector<HTMLElement>(selector)?.focus(), {
      injector: this.injector,
    });
  }
}`,
      mark: `afterNextRender(() =>`,
      part: true,
    },
    {
      path: 'src/app/task-form/task-form-page.ts',
      code: `import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
// …
    <h3 #heading tabindex="-1">{{ id() ? 'Edit task' : 'New task' }}</h3>
// …
  private readonly router = inject(Router);
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
// …
  constructor() {
    // Coming from another page: start reading at the heading.
    if (this.router.navigated) afterNextRender(() => this.heading().nativeElement.focus());
  }`,
      mark: `this.router.navigated`,
      part: true,
    },
  ],
  [
    {
      path: 'src/app/board/task-card.spec.ts',
      code: `import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Column, Task } from '../shared/task';
import { TaskCard } from './task-card';

const task: Task = { id: 1, title: 'Paint the fence', person: 'Ada', column: 'todo' };

async function show(saving: boolean) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(TaskCard);
  fixture.componentRef.setInput('task', task);
  fixture.componentRef.setInput('saving', saving);
  const moved: Column[] = [];
  fixture.componentInstance.moved.subscribe((column) => moved.push(column));
  await fixture.whenStable();
  const card: HTMLElement = fixture.nativeElement;
  const controls = () => [...card.querySelectorAll<HTMLElement>('button, a')];
  return { card, moved, controls, names: () => controls().map((c) => c.textContent?.trim()) };
}

describe('a task card', () => {
  it('offers the two other columns, and says which one was picked', async () => {
    const { names, controls, moved } = await show(false);

    expect(names()).toEqual(['Move to Doing', 'Move to Done', 'Edit', 'Delete']);
    controls()[0].click();

    expect(moved).toEqual(['doing']);
  });

  it('says that it is saving, and has no Edit until the server answers', async () => {
    const { card, names } = await show(true);

    expect(card.textContent).toContain('Saving…');
    expect(names()).toEqual(['Move to Doing', 'Move to Done', 'Delete']);
  });
});`,
      mark: `setInput('task', task)`,
    },
    {
      path: 'src/app/shared/task-store.spec.ts',
      code: `import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Task } from './task';
import { TaskStore } from './task-store';

const fence: Task = { id: 1, title: 'Paint the fence', person: 'Ada', column: 'todo' };

describe('TaskStore', () => {
  let store: TaskStore;
  let server: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(TaskStore);
    server = TestBed.inject(HttpTestingController);
    TestBed.tick(); // The resource asks on the next tick.
    server.expectOne('/api/tasks').flush([fence]);
    await TestBed.inject(ApplicationRef).whenStable();
  });

  afterEach(() => server.verify());

  it('moves a task before the server answers', async () => {
    const saved = store.update({ ...fence, column: 'done' });

    expect(store.tasks()[0].column).toBe('done');
    server.expectOne('/api/tasks/1').flush(null);

    expect(await saved).toBe(true);
    expect(store.saving()).toEqual([]);
  });

  it('puts the task back when the server refuses, and says so', async () => {
    const saved = store.update({ ...fence, column: 'done' });
    server.expectOne('/api/tasks/1').flush('', { status: 500, statusText: 'Server Error' });

    expect(await saved).toBe(false);
    expect(store.tasks()).toEqual([fence]);
    expect(store.error()).toBe('The change to “Paint the fence” was not saved.');
  });
});`,
      mark: `provideHttpClientTesting()`,
    },
    {
      path: 'src/app/app.spec.ts',
      code: `import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { practiceServer } from './practice-server';

describe('the team task board', () => {
  // Several answers of the practice server: more time than a test gets by itself.
  it('lets somebody add a task, move it and filter', { timeout: 30_000 }, async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(withInterceptors([practiceServer()])),
      ],
    });
    const harness = await RouterTestingHarness.create('/');
    const page = () => harness.routeNativeElement!;
    // The practice server takes a moment, so wait for what should be there.
    const see = (check: () => void) => vi.waitFor(check, { timeout: 5000 });
    const find = (words: string) =>
      [...page().querySelectorAll<HTMLElement>('a, button')].find(
        (control) => (control.ariaLabel ?? control.textContent?.trim()) === words,
      );
    const press = async (words: string) => {
      await see(() => expect(find(words), words).toBeDefined());
      find(words)!.click();
    };
    const fill = (selector: string, value: string) => {
      const box = page().querySelector<HTMLInputElement>(selector)!;
      box.value = value;
      box.dispatchEvent(new Event('input'));
    };
    const column = (id: string) =>
      page().querySelector(\`#column-\${id}\`)!.parentElement!.textContent;

    await press('New task');
    await see(() => expect(page().querySelector('form')).not.toBeNull());
    fill('#title', 'Buy stamps');
    fill('#person', 'Cleo');
    await press('Save');
    await see(() => expect(column('todo')).toContain('Buy stamps'));

    await see(() => expect(page().textContent).not.toContain('Saving…'));
    await press('Move to Doing: Buy stamps');
    await see(() => expect(column('doing')).toContain('Buy stamps'));

    await press('Cleo');
    await see(() => expect(page().textContent).not.toContain('Paint the fence'));
    expect(page().textContent).toContain('Buy stamps');
    expect(TestBed.inject(Router).url).toBe('/?person=Cleo');
  });
});`,
      mark: `RouterTestingHarness.create('/')`,
    },
  ],
];
