import { Component, signal } from '@angular/core';
import { FieldTree, form, FormField, FormRoot, required, validate } from '@angular/forms/signals';

@Component({
  selector: 'app-register',
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="register">
      <label for="email">Email</label>
      <input id="email" type="email" [formField]="register.email" aria-describedby="email-error" />
      <p id="email-error">{{ error(register.email) }}</p>

      <label for="repeat">Repeat the email</label>
      <input
        id="repeat"
        type="email"
        [formField]="register.repeat"
        aria-describedby="repeat-error"
      />
      <p id="repeat-error">{{ error(register.repeat) }}</p>

      <button>Register</button>
    </form>
    <p role="status">{{ done() }}</p>
  `,
})
export class Register {
  readonly done = signal('');
  private readonly model = signal({ email: '', repeat: '' });

  readonly register = form(
    this.model,
    (path) => {
      required(path.email, { message: 'Write your email.' });
      validate(path.repeat, ({ value, valueOf }) =>
        value() === valueOf(path.email)
          ? undefined
          : { kind: 'mismatch', message: 'The two emails differ.' },
      );
    },
    {
      submission: {
        action: async () => this.done.set('Registered.'),
        // Takes the visitor, keyboard and screen reader included, to the first mistake.
        onInvalid: (form) => form().errorSummary()[0].fieldTree().focusBoundControl(),
      },
    },
  );

  error(field: FieldTree<string>): string {
    return field().touched() ? (field().errors()[0]?.message ?? '') : '';
  }
}
