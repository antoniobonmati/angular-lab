import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';

@Component({
  selector: 'app-connected-name',
  imports: [FormField],
  template: `
    <label for="visitor-name">Name</label>
    <input id="visitor-name" autocomplete="off" [formField]="signup.name" />
    <p class="held">name is “{{ model().name }}”, letters: {{ model().name.length }}</p>
    <button type="button" class="btn" (click)="signup.name().value.set('Grace')">Use Grace</button>
  `,
  styleUrl: './form.css',
})
export class ConnectedName {
  protected readonly model = signal({ name: '' });
  protected readonly signup = form(this.model);
}
