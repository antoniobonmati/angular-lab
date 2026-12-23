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
import { Book } from './demo';
import { InDepth } from './in-depth';

interface Step {
  readonly name: string;
  readonly fired: boolean;
}

/** What the run does to the demo, in order: the button it presses, and its name. */
const STEPS = [
  { button: '.next', name: 'Next, in the pager' },
  { button: '.jump', name: 'Jump to 5, in the book' },
  { button: '.five', name: 'Go to 5, in the pager' },
];

@Component({
  selector: 'app-inputs-outputs-two-way',
  imports: [Book, BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './inputs-outputs-two-way.html',
  styleUrls: ['../../lesson/lesson.css', './inputs-outputs-two-way.css'],
})
export class InputsOutputsTwoWay {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild<ElementRef<HTMLElement>>('demo');

  protected readonly names = STEPS.map((step) => step.name);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; steps: Step[] } | null>(null);
  /** A new number draws a new book; 0 draws none. */
  protected readonly round = signal(0);

  /** Presses the three buttons of a new book, reading its count after each. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const demo = this.demo()!.nativeElement;
    const heard = () => Number(demo.querySelector('.heard')!.textContent);

    const steps = STEPS.map(({ button, name }) => {
      const before = heard();
      demo.querySelector<HTMLButtonElement>(button)!.click();
      this.view.detectChanges();
      return { name, fired: heard() > before };
    });

    this.result.set({ guess, steps });
    this.progress.complete(this.slug());
  }

  protected fired(steps: readonly Step[]): number {
    return steps.filter((step) => step.fired).length;
  }

  protected readonly pagerCode = `export class Pager {
  readonly page = model(1);

  next(): void {
    this.page.update((page) => page + 1); // says so
  }

  goTo(page: number): void {
    this.page.set(page); // says so, if it is another page
  }
}`;

  protected readonly bookCode = `<!-- The book's template; page = signal(1) -->
<button (click)="page.set(5)">Jump to 5</button>
<app-pager [(page)]="page" (pageChange)="hear()" />`;

  protected readonly longCode = `<!-- [(page)]="page" is short for these two -->
<app-pager
  [page]="page()"
  (pageChange)="page.set($event)"
/>`;

  // The "Now build it" solution: the source of panel.ts and settings.ts. build-it.spec.ts
  // runs those files and checks that this is the same code.
  protected readonly panelCode = `@Component({
  selector: 'app-panel',
  template: \`
    <button type="button" [attr.aria-expanded]="open()" (click)="toggle()">Details</button>
    @if (open()) {
      <p>Panel content</p>
    }
  \`,
})
export class Panel {
  readonly open = model(false);

  protected toggle(): void {
    this.open.update((open) => !open);
  }
}`;

  protected readonly settingsCode = `@Component({
  selector: 'app-settings',
  imports: [Panel],
  template: \`
    <app-panel [(open)]="open" (openChange)="count()" />
    <button type="button" class="close" (click)="open.set(false)">Close</button>
    <p>
      The panel is <span class="state">{{ open() ? 'open' : 'closed' }}</span>
    </p>
    <p>
      Changes made by the panel: <span class="count">{{ changes() }}</span>
    </p>
  \`,
})
export class Settings {
  protected readonly open = signal(false);
  protected readonly changes = signal(0);

  protected count(): void {
    this.changes.update((changes) => changes + 1);
  }
}`;
}
