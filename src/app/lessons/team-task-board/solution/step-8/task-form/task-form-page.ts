import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { COLUMNS, PEOPLE, TaskDraft } from '../shared/task';
import { TaskStore } from '../shared/task-store';

/** The form for a new task, or for the task whose id is in the address. */
@Component({
  selector: 'app-task-form-page',
  imports: [FormField, FormRoot, RouterLink],
  template: `
    <h3 #heading tabindex="-1">{{ id() ? 'Edit task' : 'New task' }}</h3>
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
  `,
  styles: `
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
  `,
})
export class TaskFormPage {
  /** From the address: tasks/3. A new task has none. */
  readonly id = input<string>();

  protected readonly store = inject(TaskStore);
  private readonly router = inject(Router);
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');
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

  constructor() {
    // Coming from another page: start reading at the heading.
    if (this.router.navigated) afterNextRender(() => this.heading().nativeElement.focus());
  }

  canLeave(): boolean {
    return !this.fields().dirty() || confirm('Leave without saving?');
  }
}
