// The same star rating twice, bound to a form whose field is disabled.
import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { disabled, form, FormField, FormValueControl } from '@angular/forms/signals';

const STARS = [
  { stars: 1, name: 'One star' },
  { stars: 2, name: 'Two stars' },
  { stars: 3, name: 'Three stars' },
  { stars: 4, name: 'Four stars' },
  { stars: 5, name: 'Five stars' },
];

const VIEW = `
  <fieldset (focusout)="leave($event)">
    <legend>Rate the book</legend>
    @for (option of options; track option.stars) {
      <label [class.lit]="option.stars <= value()">
        <input
          type="radio"
          name="rating"
          [attr.aria-label]="option.name"
          [checked]="option.stars === value()"
          [disabled]="off()"
          (change)="value.set(option.stars)"
        />
        <span aria-hidden="true">★</span>
      </label>
    }
  </fieldset>
`;

/** Declares nothing but its value. */
@Component({ selector: 'app-stars-value-only', template: VIEW, styleUrl: './stars.css' })
export class StarsValueOnly implements FormValueControl<number> {
  readonly value = model(0);

  protected readonly options = STARS;
  protected readonly off = () => false;
  // Says nothing: the form never learns that the visitor left.
  protected readonly leave: (event: FocusEvent) => void = () => undefined;
}

/** Also asks for the disabled state, says when the visitor leaves, and takes focus. */
@Component({ selector: 'app-stars', template: VIEW, styleUrl: './stars.css' })
export class Stars implements FormValueControl<number> {
  readonly value = model(0);
  readonly disabled = input(false);
  readonly touch = output<void>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly options = STARS;
  protected readonly off = computed(() => this.disabled());

  focus(options?: FocusOptions): void {
    const star = this.host.nativeElement.querySelector<HTMLInputElement>('input:checked, input');
    star?.focus(options);
  }

  protected leave(event: FocusEvent): void {
    const inside = this.host.nativeElement.contains(event.relatedTarget as Node | null);
    if (!inside) this.touch.emit();
  }
}

abstract class Poll {
  readonly model = signal({ stars: 2 });
  // Voting is closed: the field is always disabled.
  readonly vote = form(this.model, (path) => disabled(path.stars));
}

const STATE = `
  <p class="state">
    model().stars is {{ model().stars }}. The field is
    {{ vote.stars().disabled() ? 'disabled' : 'enabled' }}.
  </p>
`;

@Component({
  selector: 'app-poll-value-only',
  imports: [FormField, StarsValueOnly],
  template: '<app-stars-value-only [formField]="vote.stars" />' + STATE,
  styleUrl: './stars.css',
})
export class PollValueOnly extends Poll {}

@Component({
  selector: 'app-poll',
  imports: [FormField, Stars],
  template: '<app-stars [formField]="vote.stars" />' + STATE,
  styleUrl: './stars.css',
})
export class PollFull extends Poll {}
