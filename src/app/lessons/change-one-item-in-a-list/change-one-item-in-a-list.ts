import {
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
import { TasksChangedInPlace, TasksReplaced } from './tasks';

@Component({
  selector: 'app-change-one-item-in-a-list',
  imports: [BuildIt, CodeSample, Experiment, TasksChangedInPlace, TasksReplaced],
  templateUrl: './change-one-item-in-a-list.html',
  styleUrls: ['../../lesson/lesson.css', './change-one-item-in-a-list.css'],
})
export class ChangeOneItemInAList {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly replaces = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setReplaces(replaces: boolean): void {
    this.replaces.set(replaces);
    this.guess.set(null);
    this.result.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    // A new list, drawn at once, so that the page can tick a box and read the number.
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const demo = this.demo().nativeElement;
    demo.querySelector('input')!.click();
    this.view.detectChanges();
    this.result.set({ guess, count: Number(demo.querySelector('output')!.textContent) });
    this.progress.complete(this.slug());
  }

  protected readonly changedCode = `readonly left = computed(
  () => this.tasks().filter((task) => !task.done).length,
);

toggle(task: Task): void {
  this.tasks.update((tasks) => {
    task.done = !task.done;
    return tasks; // the same array
  });
}`;

  protected readonly replacedCode = `readonly left = computed(
  () => this.tasks().filter((task) => !task.done).length,
);

toggle(changed: Task): void {
  this.tasks.update((tasks) =>
    tasks.map((task) =>
      task.id === changed.id ? { ...task, done: !task.done } : task,
    ),
  );
}`;

  protected readonly listCode = `// Add
this.tasks.update((tasks) => [...tasks, task]);
// Remove
this.tasks.update((tasks) => tasks.filter((task) => task.id !== id));`;

  protected readonly innerSignalCode = `interface Task {
  readonly title: string;
  readonly done: WritableSignal<boolean>;
}

// The computed reads task.done(), so this is enough.
task.done.set(true);`;

  // The "Now build it" solution: the source of shopping.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly shoppingCode = `@Component({
  selector: 'app-shopping',
  template: \`
    <ul>
      @for (item of items(); track item.id) {
        <li>
          <span>{{ item.name }}: {{ item.quantity }}</span>
          <button
            type="button"
            [attr.aria-label]="'One more: ' + item.name"
            (click)="more(item.id)"
          >
            +
          </button>
        </li>
      }
    </ul>
    <p>Total: {{ total() }}</p>
  \`,
})
export class Shopping {
  readonly items = signal([
    { id: 1, name: 'Eggs', quantity: 1 },
    { id: 2, name: 'Rice', quantity: 1 },
  ]);
  readonly total = computed(() => this.items().reduce((sum, { quantity }) => sum + quantity, 0));

  more(id: number): void {
    this.items.update((items) =>
      items.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item)),
    );
  }
}`;
}
