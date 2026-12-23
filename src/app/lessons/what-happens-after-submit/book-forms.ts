// The demo's "add a book" form, sent by a handler of its own or by Signal Forms.
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  Component,
  createEnvironmentInjector,
  DestroyRef,
  EnvironmentInjector,
  inject,
  input,
  signal,
} from '@angular/core';
import { FieldTree, form, FormField, FormRoot, required, SchemaFn } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { demoApi, DemoBooks } from '../../demo-api/demo-api';

interface Draft {
  title: string;
  author: string;
}

/** A demo API of this form's own, so the books it adds do not show up in other lessons. */
function ownServer(): HttpClient {
  const server = createEnvironmentInjector(
    [provideHttpClient(withInterceptors([demoApi])), DemoBooks],
    inject(EnvironmentInjector),
  );
  inject(DestroyRef).onDestroy(() => server.destroy());
  return server.get(HttpClient);
}

@Component({
  selector: 'app-book-fields',
  imports: [FormField],
  template: `
    <div class="field">
      <label for="book-title">Title</label>
      <input
        id="book-title"
        autocomplete="off"
        [formField]="book().title"
        [attr.aria-invalid]="wrong(book().title)"
        [attr.aria-describedby]="wrong(book().title) ? 'book-title-error' : null"
      />
      @if (wrong(book().title)) {
        <p class="error" id="book-title-error">{{ book().title().errors()[0].message }}</p>
      }
    </div>
    <div class="field">
      <label for="book-author">Author</label>
      <input
        id="book-author"
        autocomplete="off"
        [formField]="book().author"
        [attr.aria-invalid]="wrong(book().author)"
        [attr.aria-describedby]="wrong(book().author) ? 'book-author-error' : null"
      />
      @if (wrong(book().author)) {
        <p class="error" id="book-author-error">{{ book().author().errors()[0].message }}</p>
      }
    </div>
  `,
  styleUrl: '../when-should-the-error-appear/demo-form.css',
})
export class BookFields {
  readonly book = input.required<FieldTree<Draft>>();

  protected wrong(field: FieldTree<string>): boolean {
    return field().touched() && field().invalid();
  }
}

const rules: SchemaFn<Draft> = (path) => {
  required(path.title, { message: 'Enter a title.' });
  required(path.author, { message: 'Enter an author.' });
};

export abstract class AddBook {
  /** How many books the server has answered "created" for. */
  readonly saved = signal(0);
  /** The requests sent so far. */
  readonly requests: Promise<void>[] = [];

  private readonly http = ownServer();
  protected readonly model = signal<Draft>({ title: '', author: '' });

  protected save(): Promise<void> {
    const book = { ...this.model(), read: false };
    const request = firstValueFrom(this.http.post('/api/books?delay=1000', book)).then(() =>
      this.saved.update((saved) => saved + 1),
    );
    this.requests.push(request);
    return request;
  }
}

@Component({
  selector: 'app-add-book-by-hand',
  imports: [BookFields],
  template: `
    <form novalidate (submit)="send($event)">
      <app-book-fields [book]="book" />
      <button type="submit" class="btn">Add book</button>
    </form>
    <p role="status">
      New books on the server: <output>{{ saved() }}</output>
    </p>
  `,
  styleUrl: '../when-should-the-error-appear/demo-form.css',
})
export class AddBookByHand extends AddBook {
  protected readonly book = form(this.model, rules);

  protected send(event: Event): void {
    event.preventDefault();
    if (this.book().valid()) this.save();
  }
}

@Component({
  selector: 'app-add-book-with-submit',
  imports: [BookFields, FormRoot],
  template: `
    <form [formRoot]="book">
      <app-book-fields [book]="book" />
      <button type="submit" class="btn">
        {{ book().submitting() ? 'Sending…' : 'Add book' }}
      </button>
    </form>
    <p role="status">
      New books on the server: <output>{{ saved() }}</output>
    </p>
  `,
  styleUrl: '../when-should-the-error-appear/demo-form.css',
})
export class AddBookWithSubmit extends AddBook {
  protected readonly book = form(this.model, rules, {
    submission: {
      action: () => this.save(),
      onInvalid: (field) => field().errorSummary()[0].fieldTree().focusBoundControl(),
    },
  });
}
