import {
  afterNextRender,
  ChangeDetectorRef,
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { InDepth } from './in-depth';
import { TaskList } from './task-list';

interface Result {
  readonly guess: number;
  /** The place of the focused button in the new list, from 1; 0 if none has the focus. */
  readonly position: number;
  readonly label: string;
}

@Component({
  selector: 'app-guide-focus-announce-changes',
  imports: [BuildIt, CodeSample, Experiment, InDepth, TaskList],
  templateUrl: './guide-focus-announce-changes.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class GuideFocusAnnounceChanges {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly demo = viewChild<ElementRef<HTMLElement>>('demo');

  protected readonly afterRender = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<Result | null>(null);
  /** A new number draws a new list; 0 draws none. */
  protected readonly round = signal(0);
  /** Only grows, so that a run never reuses what an earlier one drew. */
  private runs = 0;

  protected setAfterRender(afterRender: boolean): void {
    this.afterRender.set(afterRender);
    this.guess.set(null);
    this.result.set(null);
    this.round.set(0);
  }

  /** Deletes the second task from its own button, reads the focus, and gives it back. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    const runner = this.document.activeElement as HTMLElement | null;
    this.round.set(++this.runs);
    this.view.detectChanges();
    const demo = this.demo()!.nativeElement;
    const second = demo.querySelectorAll<HTMLButtonElement>('li button')[1];

    second.focus();
    second.click();

    // Asked after the demo's own hook, so it runs after it.
    afterNextRender(
      () => {
        const buttons = [...demo.querySelectorAll('li button')];
        const focused = this.document.activeElement;
        const position = buttons.indexOf(focused!) + 1;
        const label = position ? focused!.getAttribute('aria-label')! : '';
        this.result.set({ guess, position, label });
        this.progress.complete(this.slug());
        // The visitor was on “Run it”: a demo must not leave them somewhere else.
        runner?.focus();
      },
      { injector: this.injector },
    );
  }

  protected readonly listCode = computed(() => {
    const start = `delete(index: number) {
  const task = this.tasks()[index];
  this.tasks.update((tasks) =>
    tasks.filter((_, at) => at !== index));
  this.status.set('Deleted ' + task);

`;
    return this.afterRender()
      ? `${start}  afterNextRender(
    () => this.buttons()[index].nativeElement.focus(),
    { injector: this.injector },
  );
}`
      : `${start}  this.buttons()[index].nativeElement.focus();
}`;
  });

  protected readonly listMark = computed(() =>
    this.afterRender() ? 'afterNextRender(' : 'this.buttons()[index].nativeElement.focus();',
  );

  protected readonly templateCode = `@for (task of tasks(); track task) {
  <button #remove [attr.aria-label]="'Delete ' + task">
    Delete
  </button>
}
<p role="status">{{ status() }}</p>`;

  // The "Now build it" solution: the source of shopping-list.ts. build-it.spec.ts runs that
  // file and checks that this is the same code.
  protected readonly shoppingCode = `@Component({
  selector: 'app-shopping-list',
  template: \`
    <h3 #title tabindex="-1">Shopping</h3>
    <ul>
      @for (item of items(); track item) {
        <li>
          {{ item }}
          <button type="button" #remove [attr.aria-label]="'Delete ' + item" (click)="delete(item)">
            Delete
          </button>
        </li>
      }
    </ul>
    <p role="status">{{ status() }}</p>
  \`,
})
export class ShoppingList {
  protected readonly items = signal(['Milk', 'Rice', 'Soap']);
  protected readonly status = signal('');
  private readonly title = viewChild.required<ElementRef<HTMLElement>>('title');
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('remove');
  private readonly injector = inject(Injector);

  protected delete(item: string): void {
    const index = this.items().indexOf(item);
    this.items.update((items) => items.filter((other) => other !== item));
    this.status.set(\`Deleted \${item}.\`);

    afterNextRender(
      () => {
        // The one now in its place, or the one before, or the heading.
        const next = this.buttons()[index] ?? this.buttons().at(-1) ?? this.title();
        next.nativeElement.focus();
      },
      { injector: this.injector },
    );
  }
}`;
}
