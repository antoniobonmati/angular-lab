import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';

const START = { name: '', newsletter: false };

@Component({
  selector: 'app-signup',
  imports: [FormField, JsonPipe],
  template: `
    <label for="signup-name">Name</label>
    <input id="signup-name" [formField]="signup.name" />
    <label><input type="checkbox" [formField]="signup.newsletter" /> Send me news</label>
    <button type="button" (click)="reset()">Reset</button>
    <pre>{{ model() | json }}</pre>
  `,
})
export class Signup {
  readonly model = signal(START);
  readonly signup = form(this.model);

  reset(): void {
    // Puts the value back, and forgets that the fields were touched or changed.
    this.signup().reset(START);
  }
}
