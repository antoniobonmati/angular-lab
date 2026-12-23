// Three tasks. Deleting one moves the focus, at once or after the render.
import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';

const TASKS = ['Water plants', 'Call the bank', 'Buy bread'];

@Component({
  selector: 'app-task-list',
  template: `
    <ul>
      @for (task of tasks(); track task) {
        <li>
          <span class="task">{{ task }}</span>
          <button
            type="button"
            class="btn"
            #remove
            [attr.aria-label]="'Delete ' + task"
            (click)="delete($index)"
          >
            Delete
          </button>
        </li>
      }
    </ul>
    <p role="status">{{ status() }}</p>
    <button type="button" class="btn again" #again (click)="restore()">Put them back</button>
  `,
  styleUrl: './task-list.css',
})
export class TaskList {
  /** Whether the focus moves after the page is updated. */
  readonly afterRender = input(false);

  protected readonly tasks = signal(TASKS);
  protected readonly status = signal('');
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('remove');
  private readonly again = viewChild.required<ElementRef<HTMLButtonElement>>('again');
  private readonly injector = inject(Injector);

  protected delete(index: number): void {
    const task = this.tasks()[index];
    this.tasks.update((tasks) => tasks.filter((_, at) => at !== index));
    this.status.set(`Deleted ${task}. ${this.tasks().length} left.`);

    const moveFocus = () => {
      const buttons = this.buttons();
      (buttons[index] ?? buttons.at(-1) ?? this.again()).nativeElement.focus();
    };
    if (this.afterRender()) afterNextRender(moveFocus, { injector: this.injector });
    else moveFocus();
  }

  protected restore(): void {
    this.tasks.set(TASKS);
    this.status.set('The three tasks are back.');
  }
}
