// The demo's form, with errors that show at once or that wait for the field to be left.
import { Component, input, signal } from '@angular/core';
import {
  email,
  FieldState,
  form,
  FormField,
  FormRoot,
  minLength,
  required,
} from '@angular/forms/signals';

@Component({
  selector: 'app-sign-up',
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="signup">
      <div class="field">
        <label for="signup-name">Name</label>
        <input
          id="signup-name"
          autocomplete="name"
          [formField]="signup.name"
          [attr.aria-invalid]="wrong(signup.name())"
          [attr.aria-describedby]="wrong(signup.name()) ? 'signup-name-error' : null"
        />
        @if (wrong(signup.name())) {
          <p class="error" id="signup-name-error">{{ signup.name().errors()[0].message }}</p>
        }
      </div>
      <div class="field">
        <label for="signup-email">Email</label>
        <input
          id="signup-email"
          type="email"
          autocomplete="email"
          [formField]="signup.email"
          [attr.aria-invalid]="wrong(signup.email())"
          [attr.aria-describedby]="wrong(signup.email()) ? 'signup-email-error' : null"
        />
        @if (wrong(signup.email())) {
          <p class="error" id="signup-email-error">{{ signup.email().errors()[0].message }}</p>
        }
      </div>
      <div class="field">
        <label for="signup-password">Password</label>
        <input
          id="signup-password"
          type="password"
          autocomplete="new-password"
          [formField]="signup.password"
          [attr.aria-invalid]="wrong(signup.password())"
          [attr.aria-describedby]="wrong(signup.password()) ? 'signup-password-error' : null"
        />
        @if (wrong(signup.password())) {
          <p class="error" id="signup-password-error">
            {{ signup.password().errors()[0].message }}
          </p>
        }
      </div>
      <button type="submit" class="btn">Create account</button>
      <p role="status">
        @if (created()) {
          Account created. Nothing was sent anywhere.
        }
      </p>
    </form>
  `,
  styleUrl: './demo-form.css',
})
export class SignUp {
  /** Errors wait until the field is left, or the form is submitted. */
  readonly patient = input(false);

  protected readonly created = signal(false);
  private readonly model = signal({ name: '', email: '', password: '' });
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
    {
      submission: {
        action: async () => this.created.set(true),
        onInvalid: (field) => field().errorSummary()[0].fieldTree().focusBoundControl(),
      },
    },
  );

  protected wrong(field: FieldState<string>): boolean {
    return field.invalid() && (!this.patient() || field.touched());
  }
}
