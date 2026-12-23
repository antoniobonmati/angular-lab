import {
  ChangeDetectorRef,
  Component,
  DOCUMENT,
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
import { BookActions } from './book-actions';

@Component({
  selector: 'app-use-it-without-a-mouse',
  imports: [BookActions, BuildIt, CodeSample, Experiment],
  templateUrl: './use-it-without-a-mouse.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class UseItWithoutAMouse {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly document = inject(DOCUMENT);
  private readonly view = inject(ChangeDetectorRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly buttons = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** The demo has to accept the focus while it is being checked. */
  protected readonly checking = signal(false);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setButtons(buttons: boolean): void {
    this.buttons.set(buttons);
    this.guess.set(null);
    this.result.set(null);
    this.round.update((round) => round + 1);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.checking.set(true);
    this.view.detectChanges();
    const count = this.reachable();
    this.checking.set(false);
    this.result.set({ guess, count });
    this.progress.complete(this.slug());
  }

  /** Asks the browser: which actions accept the focus, and have a place in the Tab order? */
  private reachable(): number {
    const focused = () => this.document.activeElement as HTMLElement | null;
    const before = focused();
    const actions = this.stage().nativeElement.querySelectorAll<HTMLElement>('.action');
    const reachable = [...actions].filter((action) => {
      action.focus({ preventScroll: true });
      return focused() === action && action.tabIndex >= 0;
    });
    focused()?.blur();
    before?.focus({ preventScroll: true });
    return reachable.length;
  }

  protected readonly divCode = `<div class="action" (click)="remove()">Remove</div>`;

  protected readonly buttonCode = `<button type="button" class="action" (click)="remove()">Remove</button>`;

  protected readonly rebuiltCode = `<div
  role="button"
  tabindex="0"
  (click)="remove()"
  (keydown.enter)="remove()"
  (keydown.space)="$event.preventDefault(); remove()"
>
  Remove
</div>`;

  protected readonly nameCode = `<button type="button" [attr.aria-label]="'Remove ' + book.title">✕</button>`;

  protected readonly stateCode = `<button type="button" [attr.aria-expanded]="open()" (click)="open.set(!open())">
  Details
</button>`;

  // The "Now build it" solution: the source of solution.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly solutionCode = `@Component({
  selector: 'app-question',
  template: \`
    <h3>
      <button
        type="button"
        aria-controls="answer"
        [attr.aria-expanded]="open()"
        (click)="open.set(!open())"
      >
        Can I return a book?
      </button>
    </h3>
    <p id="answer" [hidden]="!open()">Yes, within 30 days.</p>
  \`,
})
export class Question {
  protected readonly open = signal(false);
}`;
}
