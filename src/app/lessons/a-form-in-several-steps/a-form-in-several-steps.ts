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
import { Wizard } from './wizard';

@Component({
  selector: 'app-a-form-in-several-steps',
  imports: [BuildIt, CodeSample, Experiment, Wizard],
  templateUrl: './a-form-in-several-steps.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class AFormInSeveralSteps {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required(Wizard);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly keeps = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new form. */
  protected readonly round = signal(0);

  protected setKeeps(keeps: boolean): void {
    this.keeps.set(keeps);
    this.guess.set(null);
    this.result.set(null);
    this.round.update((round) => round + 1);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    // A new form, drawn at once, so that the page can type in it and change its step.
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const stage = this.stage().nativeElement;
    const name = stage.querySelector('input')!;
    name.value = 'Ada';
    name.dispatchEvent(new Event('input'));
    // To step 2 and back, without moving the reader's focus into the demo.
    for (const step of [2, 1]) {
      this.demo().step.set(step);
      this.view.detectChanges();
    }
    this.result.set({ guess, count: stage.querySelector('input')!.value.length });
    this.progress.complete(this.slug());
  }

  protected readonly ownCode = `// Each step is a component with its own form.
export class NameStep {
  protected readonly text = form(signal(''));
}

// The parent's template:
@if (step() === 1) {
  <app-name-step />
} @else {
  <app-city-step />
}`;

  protected readonly parentCode = `// The parent owns one form for all the steps.
protected readonly model = signal({
  account: { name: '' },
  address: { city: '' },
});
protected readonly signup = form(this.model, rules);

// A step is given its part:
<app-name-step [field]="signup.account.name" />

export class NameStep {
  readonly field = input.required<FieldTree<string>>();
}`;

  protected readonly checkCode = `const part = this.step() === 1 ? this.signup.account : this.signup.address;
part().markAsTouched();
if (part().invalid()) {
  part().errorSummary()[0].fieldTree().focusBoundControl();
  return;
}`;

  protected readonly focusCode = `protected show(step: number): void {
  this.step.set(step);
  afterNextRender(() => this.heading().nativeElement.focus(), {
    injector: this.injector,
  });
}`;

  // The "Now build it" solution: the source of booking.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly solutionCode = `@Component({
  selector: 'app-booking',
  imports: [FormField],
  template: \`
    <form novalidate (submit)="forward($event)">
      <h2>Step {{ step() }} of 2</h2>

      @if (step() === 1) {
        <label for="booking-name">Your name</label>
        <input
          id="booking-name"
          autocomplete="name"
          [formField]="booking.who.name"
          [attr.aria-invalid]="wrong(booking.who.name())"
          [attr.aria-describedby]="wrong(booking.who.name()) ? 'booking-name-error' : null"
        />
        @if (wrong(booking.who.name())) {
          <p class="error" id="booking-name-error">{{ booking.who.name().errors()[0].message }}</p>
        }
        <button type="submit">Next</button>
      } @else {
        <label for="booking-guests">Guests</label>
        <input
          id="booking-guests"
          type="number"
          [formField]="booking.table.guests"
          [attr.aria-invalid]="wrong(booking.table.guests())"
          [attr.aria-describedby]="wrong(booking.table.guests()) ? 'booking-guests-error' : null"
        />
        @if (wrong(booking.table.guests())) {
          <p class="error" id="booking-guests-error">
            <!-- Half a number, such as “1e”, is an error without a message. -->
            {{ booking.table.guests().errors()[0].message ?? 'Write a number.' }}
          </p>
        }
        <button type="button" class="back" (click)="step.set(1)">Back</button>
        <button type="submit">Book</button>
      }
      <p role="status">{{ done() }}</p>
    </form>
  \`,
})
export class Booking {
  protected readonly step = signal(1);
  protected readonly done = signal('');
  private readonly model = signal({ who: { name: '' }, table: { guests: 2 } });
  protected readonly booking = form(this.model, (path) => {
    required(path.who.name, { message: 'Enter your name.' });
    required(path.table.guests, { message: 'Book for at least 1 guest.' });
    min(path.table.guests, 1, { message: 'Book for at least 1 guest.' });
  });

  protected wrong(field: Pick<FieldState<unknown>, 'touched' | 'invalid'>): boolean {
    return field.touched() && field.invalid();
  }

  protected forward(event: Event): void {
    event.preventDefault();
    const part = this.step() === 1 ? this.booking.who : this.booking.table;
    part().markAsTouched();
    if (part().invalid()) {
      part().errorSummary()[0].fieldTree().focusBoundControl();
    } else if (this.step() === 1) {
      this.step.set(2);
    } else {
      const { who, table } = this.model();
      this.done.set(\`A table for \${table.guests}, for \${who.name}.\`);
    }
  }
}`;
}
