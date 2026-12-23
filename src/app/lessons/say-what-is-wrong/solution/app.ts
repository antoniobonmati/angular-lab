import { Component, computed, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField],
  templateUrl: './app.html',
})
export class App {
  private readonly model = signal({ title: '' });
  protected readonly book = form(this.model, (path) => {
    required(path.title, { message: 'Enter a title.' });
  });

  protected readonly wrong = computed(
    () => this.book.title().touched() && this.book.title().invalid(),
  );
}
