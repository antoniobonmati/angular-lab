import {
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
  selector: 'app-board-page',
  imports: [PersonFilter, RouterLink, SearchBox, TaskColumn],
  template: `
    <h3 tabindex="-1">Team task board</h3>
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
      }
    </p>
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
  `,
  styles: `
    .new,
    button {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      font: inherit;
    }

    app-search-box {
      display: block;
      margin-top: 12px;
    }

    .columns {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
      align-items: start;
      gap: 12px;
      margin-block: 12px;
    }
  `,
})
export class BoardPage {
  /** From the address: ?person=Ada&q=fence */
  readonly person = input<string>();
  readonly q = input<string>();

  protected readonly store = inject(TaskStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  protected readonly announcement = signal('');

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
  });
  protected readonly columns = computed(() =>
    COLUMNS.map((column) => ({
      ...column,
      tasks: this.shown().filter((task) => task.column === column.id),
    })),
  );

  constructor() {
    // Coming from another page, not opening the app: start reading at the heading.
    if (inject(Router).navigated) this.focus('h3');
  }

  protected async move(task: Task, column: Column): Promise<void> {
    if (this.store.saving().includes(task.id)) return;
    const name = COLUMNS.find((other) => other.id === column)!.name;
    this.announcement.set(`“${task.title}” moved to ${name}.`);
    // The card is drawn anew in the other column: the keyboard goes with it.
    this.focus(`#task-${task.id}`);
    if (await this.store.update({ ...task, column })) return;
    this.announcement.set('');
    // Refused, so the card goes back. Follow it, unless the keyboard has moved on.
    const card = this.host.querySelector(`#task-${task.id}`);
    if (card?.contains(card.ownerDocument.activeElement)) this.focus(`#task-${task.id}`);
  }

  protected async remove(task: Task): Promise<void> {
    if (this.store.saving().includes(task.id)) return;
    this.announcement.set(`“${task.title}” deleted.`);
    this.focus(`#column-${task.column}`);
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
}
