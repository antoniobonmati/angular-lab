import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Library } from './library';

@Component({
  selector: 'app-add-book',
  imports: [FormField, FormRoot],
  template: `
    <h4>Add a book</h4>
    <form [formRoot]="book">
      <label for="title">Title</label>
      <input
        id="title"
        autocomplete="off"
        [formField]="book.title"
        [attr.aria-invalid]="titleWrong()"
        [attr.aria-describedby]="titleWrong() ? 'title-error' : null"
      />
      @if (titleWrong()) {
        <p id="title-error">{{ book.title().errors()[0].message }}</p>
      }
      <label for="author">Author</label>
      <input
        id="author"
        autocomplete="off"
        [formField]="book.author"
        [attr.aria-invalid]="authorWrong()"
        [attr.aria-describedby]="authorWrong() ? 'author-error' : null"
      />
      @if (authorWrong()) {
        <p id="author-error">{{ book.author().errors()[0].message }}</p>
      }
      <button type="submit">Add the book</button>
    </form>
  `,
  styles: `
    label,
    button {
      display: block;
      margin-top: 12px;
    }

    input,
    button {
      max-width: 100%;
      min-height: 44px;
      font: inherit;
    }
  `,
})
export class AddBook {
  private readonly library = inject(Library);
  private readonly model = signal({ title: '', author: '' });

  protected readonly book = form(
    this.model,
    (path) => {
      required(path.title, { message: 'Enter a title.' });
      required(path.author, { message: 'Enter an author.' });
    },
    {
      submission: {
        action: async (field) => {
          const { title, author } = field().value();
          this.library.add(title, author);
          // Empties the boxes and forgets they were touched, so no message shows.
          field().reset({ title: '', author: '' });
        },
        onInvalid: (field) => field().errorSummary()[0].fieldTree().focusBoundControl(),
      },
    },
  );

  protected readonly titleWrong = computed(
    () => this.book.title().touched() && this.book.title().invalid(),
  );
  protected readonly authorWrong = computed(
    () => this.book.author().touched() && this.book.author().invalid(),
  );
}
