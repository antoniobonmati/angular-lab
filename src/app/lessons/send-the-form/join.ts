import { Component, computed, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';

@Component({
  selector: 'app-join',
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="signup">
      <label for="join-name">Name</label>
      <input
        id="join-name"
        autocomplete="name"
        [formField]="signup.name"
        [attr.aria-invalid]="wrong()"
        [attr.aria-describedby]="wrong() ? 'join-name-error' : null"
      />
      @if (wrong()) {
        <p class="error" id="join-name-error">{{ signup.name().errors()[0].message }}</p>
      }
      <button type="submit" class="btn">Send</button>
    </form>
    <p class="count">Runs of send: {{ runs() }}</p>
    <p role="status">{{ welcome() }}</p>
  `,
  styleUrl: '../connect-a-text-field/form.css',
})
export class Join {
  private readonly model = signal({ name: '' });
  protected readonly runs = signal(0);
  protected readonly welcome = signal('');

  protected readonly signup = form(
    this.model,
    (path) => {
      required(path.name, { message: 'Enter your name.' });
    },
    {
      submission: {
        action: async () => this.send(),
        onInvalid: (field) => field().errorSummary()[0].fieldTree().focusBoundControl(),
      },
    },
  );

  protected readonly wrong = computed(
    () => this.signup.name().touched() && this.signup.name().invalid(),
  );

  private send() {
    this.runs.update((runs) => runs + 1);
    this.welcome.set(`Welcome, ${this.model().name}.`);
  }
}
