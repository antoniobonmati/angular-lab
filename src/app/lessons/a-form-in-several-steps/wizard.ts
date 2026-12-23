// The demo's two-step form. The fields live either in each step or in the parent.
import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { FieldTree, form, FormField, required } from '@angular/forms/signals';

@Component({
  selector: 'app-text-step',
  imports: [FormField],
  template: `
    <div class="field">
      <label [for]="inputId()">{{ label() }}</label>
      <input
        [id]="inputId()"
        [autocomplete]="autocomplete()"
        [formField]="field()"
        [attr.aria-invalid]="wrong()"
        [attr.aria-describedby]="wrong() ? inputId() + '-error' : null"
      />
      @if (wrong()) {
        <p class="error" [id]="inputId() + '-error'">{{ state().errors()[0].message }}</p>
      }
    </div>
  `,
  styleUrl: '../when-should-the-error-appear/demo-form.css',
})
export class TextStep {
  readonly field = input.required<FieldTree<string>>();
  readonly label = input.required<string>();
  readonly inputId = input.required<string>();
  readonly autocomplete = input.required<string>();

  protected readonly state = computed(() => this.field()());
  protected readonly wrong = computed(() => this.state().touched() && this.state().invalid());
}

/** A step with a form of its own: what is typed here dies with the step. */
@Component({
  selector: 'app-own-step',
  imports: [TextStep],
  template: `
    <app-text-step
      [field]="text"
      [label]="label()"
      [inputId]="inputId()"
      [autocomplete]="autocomplete()"
    />
  `,
})
export class OwnStep {
  readonly label = input.required<string>();
  readonly inputId = input.required<string>();
  readonly autocomplete = input.required<string>();

  protected readonly text = form(signal(''));
}

@Component({
  selector: 'app-wizard',
  imports: [OwnStep, TextStep],
  template: `
    <form novalidate (submit)="forward($event)">
      <h2 #heading tabindex="-1">
        Step {{ step() }} of 2: your {{ step() === 1 ? 'name' : 'city' }}
      </h2>

      @if (step() === 1) {
        @if (keeps()) {
          <app-text-step
            [field]="signup.account.name"
            label="Your name"
            inputId="step-name"
            autocomplete="name"
          />
        } @else {
          <app-own-step label="Your name" inputId="step-name" autocomplete="name" />
        }
      } @else {
        @if (keeps()) {
          <app-text-step
            [field]="signup.address.city"
            label="Your city"
            inputId="step-city"
            autocomplete="address-level2"
          />
        } @else {
          <app-own-step label="Your city" inputId="step-city" autocomplete="address-level2" />
        }
      }

      <div class="buttons">
        @if (step() === 2) {
          <button type="button" class="btn back" (click)="show(1)">Back</button>
        }
        <button type="submit" class="btn">{{ step() === 1 ? 'Next' : 'Create account' }}</button>
      </div>
      <p role="status">
        @if (done()) {
          Account for {{ model().account.name || '(no name)' }}, in
          {{ model().address.city || '(no city)' }}. Nothing was sent.
        }
      </p>
    </form>
  `,
  styleUrl: '../when-should-the-error-appear/demo-form.css',
})
export class Wizard {
  /** The parent owns the fields. */
  readonly keeps = input(false);

  private readonly injector = inject(Injector);
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');

  readonly step = signal(1);
  protected readonly done = signal(false);
  protected readonly model = signal({ account: { name: '' }, address: { city: '' } });
  protected readonly signup = form(this.model, (path) => {
    required(path.account.name, { message: 'Enter your name.' });
    required(path.address.city, { message: 'Enter your city.' });
  });

  /** Opens a step and puts the focus on its heading. */
  protected show(step: number): void {
    this.step.set(step);
    this.done.set(false);
    afterNextRender(() => this.heading().nativeElement.focus(), { injector: this.injector });
  }

  protected forward(event: Event): void {
    event.preventDefault();
    if (this.keeps()) {
      const part = this.step() === 1 ? this.signup.account : this.signup.address;
      part().markAsTouched();
      if (part().invalid()) {
        part().errorSummary()[0].fieldTree().focusBoundControl();
        return;
      }
    }
    if (this.step() === 1) this.show(2);
    else this.done.set(true);
  }
}
