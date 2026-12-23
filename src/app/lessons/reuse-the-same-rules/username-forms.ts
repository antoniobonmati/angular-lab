// The demo's two forms, each with its own copy of the rules or both with one schema.
import { Component, signal } from '@angular/core';
import {
  apply,
  FieldTree,
  form,
  FormField,
  FormRoot,
  minLength,
  required,
  SchemaFn,
} from '@angular/forms/signals';
import { usernameRules } from './username-rules';

const VIEW = `
  <form [formRoot]="fields">
    <div class="field">
      <label [for]="id">{{ title }}: username</label>
      <input
        [id]="id"
        autocomplete="username"
        [formField]="fields.username"
        [attr.aria-invalid]="wrong()"
        [attr.aria-describedby]="wrong() ? id + '-error' : null"
      />
      @if (wrong()) {
        <p class="error" [id]="id + '-error'">{{ fields.username().errors()[0].message }}</p>
      }
    </div>
    <button type="submit" class="btn">{{ button }}</button>
    <p role="status">
      @if (saved()) {
        Saved. Nothing was sent anywhere.
      }
    </p>
  </form>
`;

interface Account {
  username: string;
}

abstract class UsernameForm {
  abstract readonly id: string;
  abstract readonly title: string;
  abstract readonly button: string;
  protected abstract readonly fields: FieldTree<Account>;
  protected readonly saved = signal(false);
  private readonly model = signal<Account>({ username: '' });

  protected build(rules: SchemaFn<Account>) {
    return form(this.model, rules, {
      submission: {
        action: async () => this.saved.set(true),
        onInvalid: (field) => field().errorSummary()[0].fieldTree().focusBoundControl(),
      },
    });
  }

  protected wrong(): boolean {
    const username = this.fields.username();
    return username.touched() && username.invalid();
  }
}

@Component({
  selector: 'app-sign-up-with-copy',
  imports: [FormField, FormRoot],
  template: VIEW,
  styleUrl: '../when-should-the-error-appear/demo-form.css',
})
export class SignUpWithCopy extends UsernameForm {
  readonly id = 'signup-username';
  readonly title = 'Sign up';
  readonly button = 'Create account';
  protected readonly fields = this.build((path) => {
    required(path.username, { message: 'Enter a username.' });
    minLength(path.username, 5, { message: 'Use at least 5 letters.' });
  });
}

@Component({
  selector: 'app-profile-with-copy',
  imports: [FormField, FormRoot],
  template: VIEW,
  styleUrl: '../when-should-the-error-appear/demo-form.css',
})
export class ProfileWithCopy extends UsernameForm {
  readonly id = 'profile-username';
  readonly title = 'Edit profile';
  readonly button = 'Save';
  protected readonly fields = this.build((path) => {
    required(path.username, { message: 'Enter a username.' });
    // Copied from sign-up when the minimum was still 3.
    minLength(path.username, 3, { message: 'Use at least 3 letters.' });
  });
}

@Component({
  selector: 'app-sign-up-with-schema',
  imports: [FormField, FormRoot],
  template: VIEW,
  styleUrl: '../when-should-the-error-appear/demo-form.css',
})
export class SignUpWithSchema extends UsernameForm {
  readonly id = 'signup-username';
  readonly title = 'Sign up';
  readonly button = 'Create account';
  protected readonly fields = this.build((path) => apply(path.username, usernameRules));
}

@Component({
  selector: 'app-profile-with-schema',
  imports: [FormField, FormRoot],
  template: VIEW,
  styleUrl: '../when-should-the-error-appear/demo-form.css',
})
export class ProfileWithSchema extends UsernameForm {
  readonly id = 'profile-username';
  readonly title = 'Edit profile';
  readonly button = 'Save';
  protected readonly fields = this.build((path) => apply(path.username, usernameRules));
}
