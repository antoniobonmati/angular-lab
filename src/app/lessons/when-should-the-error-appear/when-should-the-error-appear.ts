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
import { SignUp } from './sign-up';

@Component({
  selector: 'app-when-should-the-error-appear',
  imports: [BuildIt, CodeSample, Experiment, SignUp],
  templateUrl: './when-should-the-error-appear.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class WhenShouldTheErrorAppear {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly patient = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** 0 shows the plan. A new number draws a new form. */
  protected readonly round = signal(0);

  protected setPatient(patient: boolean): void {
    this.patient.set(patient);
    this.guess.set(null);
    this.result.set(null);
    this.round.set(0);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    // A new form, drawn at once, so that the page can type in it and count the messages.
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const demo = this.demo().nativeElement;
    const name = demo.querySelector('input')!;
    name.value = 'a';
    name.dispatchEvent(new Event('input'));
    this.view.detectChanges();
    this.result.set({ guess, count: demo.querySelectorAll('.error').length });
    this.progress.complete(this.slug());
  }

  protected readonly formCode = `private readonly model = signal({ name: '', email: '', password: '' });

protected readonly signup = form(
  this.model,
  (path) => {
    required(path.name, { message: 'Enter your name.' });
    minLength(path.name, 2, { message: 'Use at least 2 letters.' });
    required(path.email, { message: 'Enter your email.' });
    email(path.email, { message: 'Enter an email such as ada@example.com.' });
    required(path.password, { message: 'Choose a password.' });
    minLength(path.password, 8, { message: 'Use at least 8 characters.' });
  },
  { submission: { action: async () => this.created.set(true) } },
);`;

  protected readonly eagerCode = `<form [formRoot]="signup">
  <label for="email">Email</label>
  <input id="email" type="email" [formField]="signup.email" />

  @if (signup.email().invalid()) {
    <p>{{ signup.email().errors()[0].message }}</p>
  }
</form>`;

  protected readonly patientCode = `<input
  id="email"
  type="email"
  [formField]="signup.email"
  [attr.aria-invalid]="wrong(signup.email())"
  [attr.aria-describedby]="wrong(signup.email()) ? 'email-error' : null"
/>

@if (wrong(signup.email())) {
  <p id="email-error">{{ signup.email().errors()[0].message }}</p>
}

// In the class:
protected wrong(field: FieldState<string>): boolean {
  return field.touched() && field.invalid();
}`;

  protected readonly focusCode = `submission: {
  action: async () => this.created.set(true),
  onInvalid: (field) =>
    field().errorSummary()[0].fieldTree().focusBoundControl(),
}`;

  // The "Now build it" solution: the source of join-form.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly solutionCode = `@Component({
  selector: 'app-join-form',
  imports: [FormField, FormRoot],
  template: \`
    <form [formRoot]="join">
      <label for="join-email">Email</label>
      <input
        id="join-email"
        type="email"
        autocomplete="email"
        [formField]="join.email"
        [attr.aria-invalid]="wrong(join.email())"
        [attr.aria-describedby]="wrong(join.email()) ? 'join-email-error' : null"
      />
      @if (wrong(join.email())) {
        <p class="error" id="join-email-error">{{ join.email().errors()[0].message }}</p>
      }

      <label for="join-password">Password</label>
      <input
        id="join-password"
        type="password"
        autocomplete="new-password"
        [formField]="join.password"
        [attr.aria-invalid]="wrong(join.password())"
        [attr.aria-describedby]="wrong(join.password()) ? 'join-password-error' : null"
      />
      @if (wrong(join.password())) {
        <p class="error" id="join-password-error">{{ join.password().errors()[0].message }}</p>
      }

      <button type="submit">Sign up</button>
      <p role="status">{{ welcome() }}</p>
    </form>
  \`,
})
export class JoinForm {
  protected readonly welcome = signal('');
  private readonly model = signal({ email: '', password: '' });
  protected readonly join = form(
    this.model,
    (path) => {
      required(path.email, { message: 'Enter your email.' });
      email(path.email, { message: 'Enter an email such as ada@example.com.' });
      required(path.password, { message: 'Choose a password.' });
      minLength(path.password, 8, { message: 'Use at least 8 characters.' });
    },
    {
      submission: {
        action: async () => this.welcome.set('Welcome!'),
        onInvalid: (field) => field().errorSummary()[0].fieldTree().focusBoundControl(),
      },
    },
  );

  protected wrong(field: FieldState<string>): boolean {
    return field.touched() && field.invalid();
  }
}`;
}
