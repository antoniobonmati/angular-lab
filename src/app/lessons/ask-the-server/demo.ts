// A new book's title, checked against the books of the demo API. The requests are counted.
import {
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
  withRequestsMadeViaParent,
} from '@angular/common/http';
import {
  Component,
  computed,
  createEnvironmentInjector,
  DestroyRef,
  EnvironmentInjector,
  inject,
  signal,
} from '@angular/core';
import {
  FieldTree,
  form,
  FormField,
  minLength,
  required,
  validateHttp,
} from '@angular/forms/signals';
import type { Book } from '../../demo-api/demo-api';

interface NewBook {
  readonly title: string;
}

const VIEW = `
  <label for="new-title">Title of the new book</label>
  <input
    id="new-title"
    autocomplete="off"
    aria-describedby="new-title-status"
    [formField]="book.title"
    [attr.aria-invalid]="(book.title().dirty() || book.title().touched()) && book.title().invalid()"
  />
  <p id="new-title-status" role="status">{{ status() }}</p>
  <p>Requests sent: <output>{{ sent().length }}</output></p>
  <ul aria-label="Requests sent">
    @for (url of sent(); track $index) {
      <li><code>GET {{ url }}</code></li>
    }
  </ul>
`;

/** An injector whose HttpClient notes each request and hands it on to the application's. */
function countingInjector(note: (url: string) => void): EnvironmentInjector {
  const count: HttpInterceptorFn = (request, next) => {
    note(request.urlWithParams);
    return next(request);
  };
  const injector = createEnvironmentInjector(
    [provideHttpClient(withRequestsMadeViaParent(), withInterceptors([count]))],
    inject(EnvironmentInjector),
  );
  inject(DestroyRef).onDestroy(() => injector.destroy());
  return injector;
}

abstract class TitleForm {
  protected readonly sent = signal<readonly string[]>([]);
  private readonly model = signal<NewBook>({ title: '' });
  private readonly injector = countingInjector((url) => this.sent.update((all) => [...all, url]));

  abstract readonly book: FieldTree<NewBook>;

  protected readonly status = computed(() => {
    const title = this.book.title();
    if (title.pending()) return 'Checking…';
    if (!title.value()) return '';
    return title.errors()[0]?.message ?? `“${title.value()}” is free.`;
  });

  protected titleForm(debounce?: number): FieldTree<NewBook> {
    return form(
      this.model,
      (path) => {
        required(path.title, { message: 'Write a title.' });
        minLength(path.title, 3, { message: 'Write at least 3 letters.' });
        validateHttp<string, Book[]>(path.title, {
          request: ({ value }) => `/api/books?q=${encodeURIComponent(value())}&delay=200`,
          debounce,
          onSuccess: (books, { value }) =>
            books.some((book) => book.title.toLowerCase() === value().toLowerCase())
              ? { kind: 'taken', message: `“${value()}” is already on the shelf.` }
              : undefined,
          onError: () => ({ kind: 'unchecked', message: 'Could not check the title. Try again.' }),
        });
      },
      { injector: this.injector },
    );
  }
}

/** Asks as soon as the other rules pass. */
@Component({
  selector: 'app-title-now',
  imports: [FormField],
  template: VIEW,
  styleUrl: './field.css',
})
export class TitleNow extends TitleForm {
  readonly book = this.titleForm();
}

/** Asks when the value has been still for 300 ms. */
@Component({
  selector: 'app-title-debounced',
  imports: [FormField],
  template: VIEW,
  styleUrl: './field.css',
})
export class TitleDebounced extends TitleForm {
  readonly book = this.titleForm(300);
}
