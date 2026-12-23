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
import { PollFull, PollValueOnly } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-your-own-control',
  imports: [BuildIt, CodeSample, Experiment, InDepth, PollFull, PollValueOnly],
  templateUrl: './your-own-control.html',
  styleUrls: ['../../lesson/lesson.css', './your-own-control.css'],
})
export class YourOwnControl {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly full = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; lit: number; full: boolean } | null>(null);
  /** A new number draws a new control. */
  protected readonly round = signal(0);

  protected setFull(full: boolean): void {
    this.full.set(full);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Presses the fourth star of a new control and counts the lit ones. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const demo = this.demo().nativeElement;
    demo.querySelectorAll('input')[3].click();
    this.view.detectChanges();
    const lit = demo.querySelectorAll('label.lit').length;
    this.result.set({ guess, lit, full: this.full() });
    this.progress.complete(this.slug());
  }

  protected readonly valueOnlyCode = `export class Stars implements FormValueControl<number> {
  readonly value = model(0);
}`;

  protected readonly fullCode = `export class Stars implements FormValueControl<number> {
  readonly value = model(0);
  readonly disabled = input(false); // [disabled]="disabled()" on each radio
  readonly touch = output<void>();  // emitted when focus leaves the stars

  focus(options?: FocusOptions): void {
    this.host.nativeElement.querySelector('input')?.focus(options);
  }
}`;

  protected readonly useCode = `readonly vote = form(this.model, (path) => disabled(path.stars));
// In the template:
// <app-stars [formField]="vote.stars" />`;

  // The "Now build it" solution: the source of stepper.ts and order.ts. build-it.spec.ts runs
  // those files and checks that this is the same code.
  protected readonly stepperCode = `@Component({
  selector: 'app-stepper',
  host: {
    role: 'group',
    'aria-label': 'Copies',
    '(focusout)': 'leave($event)',
  },
  template: \`
    <button
      type="button"
      class="less"
      aria-label="One less"
      [disabled]="disabled()"
      [attr.aria-disabled]="atMin()"
      (click)="step(-1)"
    >
      −
    </button>
    <output>{{ value() }}</output>
    <button
      type="button"
      class="more"
      aria-label="One more"
      [disabled]="disabled()"
      [attr.aria-disabled]="atMax()"
      (click)="step(1)"
    >
      +
    </button>
  \`,
})
export class Stepper implements FormValueControl<number> {
  readonly value = model(0);
  // [formField] fills the inputs that have these names.
  readonly disabled = input(false);
  readonly min = input<number>();
  readonly max = input<number>();
  readonly touch = output<void>();

  protected readonly atMin = computed(() => this.value() <= (this.min() ?? -Infinity));
  protected readonly atMax = computed(() => this.value() >= (this.max() ?? Infinity));

  protected step(by: number): void {
    // aria-disabled keeps the button focusable: stop here.
    if (by < 0 ? this.atMin() : this.atMax()) return;
    this.value.update((value) => value + by);
  }

  protected leave(event: FocusEvent): void {
    const group = event.currentTarget as HTMLElement;
    const next = event.relatedTarget as Node | null;
    if (!group.contains(next)) this.touch.emit();
  }
}`;

  protected readonly orderCode = `@Component({
  selector: 'app-order',
  imports: [FormField, Stepper],
  template: \`
    <app-stepper [formField]="order.copies" />
    <label><input type="checkbox" [formField]="order.soldOut" /> Sold out</label>
  \`,
})
export class Order {
  private readonly model = signal({ copies: 1, soldOut: false });

  readonly order = form(this.model, (path) => {
    min(path.copies, 1);
    max(path.copies, 5);
    disabled(path.copies, { when: ({ valueOf }) => valueOf(path.soldOut) });
  });
}`;
}
