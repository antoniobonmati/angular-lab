import { Component, computed, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';

@Component({
  selector: 'app-name-field',
  imports: [FormField],
  template: `
    <label for="wanted-name">Name</label>
    <input
      id="wanted-name"
      autocomplete="name"
      [formField]="signup.name"
      [attr.aria-invalid]="wrong()"
      [attr.aria-describedby]="wrong() ? 'wanted-name-error' : null"
    />
    @if (wrong()) {
      <p class="error" id="wanted-name-error">{{ signup.name().errors()[0].message }}</p>
    }
  `,
  styleUrl: '../connect-a-text-field/form.css',
})
export class NameField {
  private readonly model = signal({ name: '' });
  readonly signup = form(this.model, (path) => {
    required(path.name, { message: 'Enter your name.' });
  });

  protected readonly wrong = computed(
    () => this.signup.name().touched() && this.signup.name().invalid(),
  );
}
