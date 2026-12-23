import { Component, computed, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField, FormRoot],
  templateUrl: './app.html',
})
export class App {
  private readonly model = signal({ title: '' });
  protected readonly books = signal<string[]>([]);

  protected readonly book = form(
    this.model,
    (path) => {
      required(path.title, { message: 'Enter a title.' });
    },
    {
      submission: {
        action: async () => this.books.update((books) => [...books, this.model().title]),
        onInvalid: (field) => field().errorSummary()[0].fieldTree().focusBoundControl(),
      },
    },
  );

  protected readonly wrong = computed(
    () => this.book.title().touched() && this.book.title().invalid(),
  );
}
