import { Component, computed, input, model } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';

/** How long a talk lasts, in steps of 15 minutes. A control of your own for [formField]. */
@Component({
  selector: 'app-minutes',
  template: `
    <button
      type="button"
      aria-label="15 minutes less"
      [attr.aria-disabled]="atMin()"
      (click)="step(-15)"
    >
      −
    </button>
    <output>{{ value() }} minutes</output>
    <button
      type="button"
      aria-label="15 minutes more"
      [attr.aria-disabled]="atMax()"
      (click)="step(15)"
    >
      +
    </button>
  `,
  styles: `
    button {
      min-width: 44px;
      min-height: 44px;
      font: inherit;
    }

    [aria-disabled='true'] {
      opacity: 0.5;
    }

    output {
      display: inline-block;
      min-width: 8em;
      text-align: center;
    }
  `,
})
export class MinutesPicker implements FormValueControl<number> {
  readonly value = model(0);
  // [formField] fills these two from the min() and max() rules.
  readonly min = input<number>();
  readonly max = input<number>();

  protected readonly atMin = computed(() => this.value() <= (this.min() ?? -Infinity));
  protected readonly atMax = computed(() => this.value() >= (this.max() ?? Infinity));

  protected step(by: number): void {
    // aria-disabled keeps the button focusable: stop here.
    if (by < 0 ? this.atMin() : this.atMax()) return;
    this.value.update((value) => value + by);
  }
}
