import { Component, signal } from '@angular/core';
import { form } from '@angular/forms/signals';

@Component({
  selector: 'app-plain-name',
  template: `
    <label for="visitor-name">Name</label>
    <input id="visitor-name" autocomplete="off" />
    <p class="held">name is “{{ model().name }}”, letters: {{ model().name.length }}</p>
    <button type="button" class="btn" (click)="signup.name().value.set('Grace')">Use Grace</button>
  `,
  styleUrl: './form.css',
})
export class PlainName {
  protected readonly model = signal({ name: '' });
  protected readonly signup = form(this.model);
}
