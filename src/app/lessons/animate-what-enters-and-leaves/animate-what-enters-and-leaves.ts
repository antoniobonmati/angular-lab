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
import { BookPile } from './book-pile';
import { Messages } from './solution';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
  selector: 'app-animate-what-enters-and-leaves',
  imports: [BookPile, BuildIt, CodeSample, Experiment, Messages],
  templateUrl: './animate-what-enters-and-leaves.html',
  styleUrls: ['../../lesson/lesson.css', './animate-what-enters-and-leaves.css'],
})
export class AnimateWhatEntersAndLeaves {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly leaves = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  protected readonly running = signal(false);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setLeaves(leaves: boolean): void {
    this.leaves.set(leaves);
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
    const stage = this.stage().nativeElement;
    // Let the rows finish coming in.
    await pause(500);
    // The switch or another run has replaced this demo in the meantime.
    if (round !== this.round()) return;
    stage.querySelector<HTMLButtonElement>('li button')!.click();
    await pause(100);
    if (round !== this.round()) return;
    this.running.set(false);
    this.result.set({ guess, count: stage.querySelectorAll('li').length });
    this.progress.complete(this.slug());
  }

  protected readonly plainCode = `@for (book of books(); track book.id) {
  <li animate.enter="entering">{{ book.title }}</li>
}`;

  protected readonly leaveCode = `@for (book of books(); track book.id) {
  <li animate.enter="entering" animate.leave="leaving">{{ book.title }}</li>
}`;

  protected readonly cssCode = `.entering {
  animation: appear 0.4s ease;
}

.leaving {
  animation: appear 0.4s ease reverse forwards;
}

@keyframes appear {
  from {
    opacity: 0;
    translate: -24px 0;
  }
}`;

  protected readonly motionCode = `@media (prefers-reduced-motion: reduce) {
  .entering,
  .leaving {
    animation: none;
  }
}`;

  protected readonly functionCode = `// <li (animate.leave)="fly($event)">
protected fly(event: AnimationCallbackEvent): void {
  const animation = event.target.animate({ translate: '100vw' }, 400);
  animation.onfinish = () => event.animationComplete();
}`;

  // The "Now build it" solution: the source of solution.ts, which also runs beside it.
  protected readonly solutionCode = `@Component({
  selector: 'app-messages',
  template: \`
    <button type="button" class="add" (click)="add()">Add a message</button>
    <ul>
      @for (message of messages(); track message) {
        <li animate.enter="entering" animate.leave="leaving">
          <span>Message {{ message }}</span>
          <button
            type="button"
            [attr.aria-label]="'Dismiss message ' + message"
            (click)="dismiss(message)"
          >
            Dismiss
          </button>
        </li>
      }
    </ul>
  \`,
  styles: \`
    .entering {
      animation: fade 0.4s ease;
    }

    .leaving {
      animation: fade 0.4s ease reverse forwards;
    }

    @keyframes fade {
      from {
        opacity: 0;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .entering,
      .leaving {
        animation: none;
      }
    }
  \`,
})
export class Messages {
  private latest = 1;
  protected readonly messages = signal([1]);

  protected add(): void {
    const message = ++this.latest;
    this.messages.update((messages) => [...messages, message]);
  }

  protected dismiss(message: number): void {
    this.messages.update((messages) => messages.filter((other) => other !== message));
  }
}`;
}
