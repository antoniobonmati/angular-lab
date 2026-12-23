import { Component, signal } from '@angular/core';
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
  selector: 'app-join-form',
  imports: [FormField, FormRoot],
  template: `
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
  `,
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
}
