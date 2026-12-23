import { Component, computed, input, model, output } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';

@Component({
  selector: 'app-stepper',
  host: {
    role: 'group',
    'aria-label': 'Copies',
    '(focusout)': 'leave($event)',
  },
  template: `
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
  `,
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
}
