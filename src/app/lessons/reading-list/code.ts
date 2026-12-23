// The files each step writes, as the page shows them. They are those of solution/step-<n>/, which
// build-it.spec.ts compiles, runs and compares with these.
export interface SolutionFile {
  /** Where it goes in the visitor's project. */
  readonly path: string;
  readonly code: string;
  /** The piece of the code to mark. */
  readonly mark?: string;
}

export const SOLUTIONS: readonly (readonly SolutionFile[])[] = [
  [
    {
      path: 'src/app/book-list.ts',
      code: `import { Component } from '@angular/core';

@Component({
  selector: 'app-book-list',
  template: \`
    <h3>Reading list</h3>
    <ul>
      <li>Frankenstein</li>
      <li>Dracula</li>
      <li>Emma</li>
    </ul>
  \`,
})
export class BookList {}`,
      mark: '<h3>Reading list</h3>',
    },
    {
      path: 'src/app/app.ts',
      code: `import { Component } from '@angular/core';
import { BookList } from './book-list';

@Component({
  selector: 'app-root',
  imports: [BookList],
  template: '<app-book-list />',
})
export class App {}`,
      mark: 'imports: [BookList]',
    },
  ],
  [
    {
      path: 'src/app/book-list.ts',
      code: `import { Component } from '@angular/core';

@Component({
  selector: 'app-book-list',
  template: \`
    <h3>Reading list</h3>
    <p>{{ books.length }} books</p>
    <ul>
      @for (book of books; track book.title) {
        <li>
          <b>{{ book.title }}</b> by {{ book.author }}
        </li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
  \`,
})
export class BookList {
  protected readonly books = [
    { title: 'Frankenstein', author: 'Mary Shelley' },
    { title: 'Dracula', author: 'Bram Stoker' },
    { title: 'Emma', author: 'Jane Austen' },
  ];
}`,
      mark: '@for (book of books; track book.title)',
    },
  ],
  [
    {
      path: 'src/app/book.ts',
      code: `export interface Book {
  readonly id: number;
  readonly title: string;
  readonly author: string;
}`,
      mark: 'interface Book',
    },
    {
      path: 'src/app/book-list.ts',
      code: `import { Component } from '@angular/core';
import { Book } from './book';

@Component({
  selector: 'app-book-list',
  template: \`
    <h3>Reading list</h3>
    <p>{{ books.length }} books</p>
    <ul>
      @for (book of books; track book.id) {
        <li>
          <b>{{ book.title }}</b> by {{ book.author }}
        </li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
  \`,
})
export class BookList {
  protected readonly books: Book[] = [
    { id: 1, title: 'Frankenstein', author: 'Mary Shelley' },
    { id: 2, title: 'Dracula', author: 'Bram Stoker' },
    { id: 3, title: 'Emma', author: 'Jane Austen' },
  ];
}`,
      mark: 'books: Book[]',
    },
  ],
  [
    {
      path: 'src/app/book-list.ts',
      code: `import { Component, computed, signal } from '@angular/core';
import { Book } from './book';

@Component({
  selector: 'app-book-list',
  template: \`
    <h3>Reading list</h3>
    <p>{{ count() }} books</p>
    <ul>
      @for (book of books(); track book.id) {
        <li>
          <b>{{ book.title }}</b> by {{ book.author }}
        </li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
    <button type="button" (click)="addDune()">Add Dune</button>
  \`,
  styles: 'button { font: inherit; min-height: 44px; }',
})
export class BookList {
  protected readonly books = signal<Book[]>([
    { id: 1, title: 'Frankenstein', author: 'Mary Shelley' },
    { id: 2, title: 'Dracula', author: 'Bram Stoker' },
    { id: 3, title: 'Emma', author: 'Jane Austen' },
  ]);
  protected readonly count = computed(() => this.books().length);

  protected addDune() {
    this.books.update((books) => [
      ...books,
      { id: books.length + 1, title: 'Dune', author: 'Frank Herbert' },
    ]);
  }
}`,
      mark: 'signal<Book[]>',
    },
  ],
  [
    {
      path: 'src/app/read-box.ts',
      code: `import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-read-box',
  template: \`
    <label>
      <input type="checkbox" [checked]="read()" (change)="toggled.emit()" />
      I have read {{ bookTitle() }}
    </label>
  \`,
  styles: 'label { display: flex; align-items: center; gap: 8px; min-height: 44px; }',
})
export class ReadBox {
  readonly bookTitle = input.required<string>();
  readonly read = input.required<boolean>();
  readonly toggled = output();
}`,
      mark: 'output()',
    },
    {
      path: 'src/app/book-list.ts',
      code: `import { Component, computed, signal } from '@angular/core';
import { Book } from './book';
import { ReadBox } from './read-box';

@Component({
  selector: 'app-book-list',
  imports: [ReadBox],
  template: \`
    <h3>Reading list</h3>
    <p>You have read {{ readIds().length }} of {{ count() }}.</p>
    <ul>
      @for (book of books(); track book.id) {
        <li>
          <b>{{ book.title }}</b> by {{ book.author }}
          <app-read-box
            [bookTitle]="book.title"
            [read]="readIds().includes(book.id)"
            (toggled)="toggleRead(book.id)"
          />
        </li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
    <button type="button" (click)="addDune()">Add Dune</button>
  \`,
  styles: 'li { margin-block: 12px; } button { font: inherit; min-height: 44px; }',
})
export class BookList {
  protected readonly books = signal<Book[]>([
    { id: 1, title: 'Frankenstein', author: 'Mary Shelley' },
    { id: 2, title: 'Dracula', author: 'Bram Stoker' },
    { id: 3, title: 'Emma', author: 'Jane Austen' },
  ]);
  protected readonly count = computed(() => this.books().length);
  protected readonly readIds = signal<number[]>([]);

  protected addDune() {
    this.books.update((books) => [
      ...books,
      { id: books.length + 1, title: 'Dune', author: 'Frank Herbert' },
    ]);
  }

  protected toggleRead(id: number) {
    this.readIds.update((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id],
    );
  }
}`,
      mark: '<app-read-box',
    },
  ],
  [
    {
      path: 'src/app/library.ts',
      code: `import { computed, Service, signal } from '@angular/core';
import { Book } from './book';

@Service()
export class Library {
  readonly books = signal<Book[]>([
    { id: 1, title: 'Frankenstein', author: 'Mary Shelley' },
    { id: 2, title: 'Dracula', author: 'Bram Stoker' },
    { id: 3, title: 'Emma', author: 'Jane Austen' },
  ]);
  private readonly readIds = signal<number[]>([]);
  readonly readCount = computed(() => this.readIds().length);

  isRead(id: number) {
    return this.readIds().includes(id);
  }

  toggleRead(id: number) {
    this.readIds.update((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id],
    );
  }

  add(title: string, author: string) {
    this.books.update((books) => [...books, { id: books.length + 1, title, author }]);
  }
}`,
      mark: '@Service()',
    },
    {
      path: 'src/app/read-count.ts',
      code: `import { Component, inject } from '@angular/core';
import { Library } from './library';

@Component({
  selector: 'app-read-count',
  template: '<p>You have read {{ library.readCount() }} of {{ library.books().length }}.</p>',
})
export class ReadCount {
  protected readonly library = inject(Library);
}`,
      mark: 'inject(Library)',
    },
    {
      path: 'src/app/book-list.ts',
      code: `import { Component, inject } from '@angular/core';
import { Library } from './library';
import { ReadBox } from './read-box';
import { ReadCount } from './read-count';

@Component({
  selector: 'app-book-list',
  imports: [ReadBox, ReadCount],
  template: \`
    <h3>Reading list</h3>
    <app-read-count />
    <ul>
      @for (book of library.books(); track book.id) {
        <li>
          <b>{{ book.title }}</b> by {{ book.author }}
          <app-read-box
            [bookTitle]="book.title"
            [read]="library.isRead(book.id)"
            (toggled)="library.toggleRead(book.id)"
          />
        </li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
    <button type="button" (click)="library.add('Dune', 'Frank Herbert')">Add Dune</button>
  \`,
  styles: 'li { margin-block: 12px; } button { font: inherit; min-height: 44px; }',
})
export class BookList {
  protected readonly library = inject(Library);
}`,
      mark: 'inject(Library)',
    },
  ],
  [
    {
      path: 'src/app/app.config.ts',
      code: `import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
  ],
};`,
      mark: 'withComponentInputBinding()',
    },
    {
      path: 'src/app/app.routes.ts',
      code: `import { Routes } from '@angular/router';
import { BookList } from './book-list';
import { BookPage } from './book-page';
import { NotFound } from './not-found';

export const routes: Routes = [
  { path: '', component: BookList },
  { path: 'books/:id', component: BookPage },
  { path: '**', component: NotFound },
];`,
      mark: "path: 'books/:id'",
    },
    {
      path: 'src/app/app.ts',
      code: `import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {}`,
      mark: '<router-outlet />',
    },
    {
      path: 'src/app/book-list.ts',
      code: `import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Library } from './library';
import { ReadCount } from './read-count';

@Component({
  selector: 'app-book-list',
  imports: [ReadCount, RouterLink],
  template: \`
    <h3>Reading list</h3>
    <app-read-count />
    <ul>
      @for (book of library.books(); track book.id) {
        <li>
          <a [routerLink]="['/books', book.id]">{{ book.title }}</a> by {{ book.author }}
          @if (library.isRead(book.id)) {
            <b>(read)</b>
          }
        </li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
    <button type="button" (click)="library.add('Dune', 'Frank Herbert')">Add Dune</button>
  \`,
  styles: 'li { margin-block: 12px; } button { font: inherit; min-height: 44px; }',
})
export class BookList {
  protected readonly library = inject(Library);
}`,
      mark: '[routerLink]="[\'/books\', book.id]"',
    },
    {
      path: 'src/app/book-page.ts',
      code: `import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Library } from './library';
import { ReadBox } from './read-box';

@Component({
  selector: 'app-book-page',
  imports: [ReadBox, RouterLink],
  template: \`
    @if (book(); as book) {
      <h3>{{ book.title }}</h3>
      <p>by {{ book.author }}</p>
      <app-read-box
        [bookTitle]="book.title"
        [read]="library.isRead(book.id)"
        (toggled)="library.toggleRead(book.id)"
      />
    } @else {
      <p>There is no such book.</p>
    }
    <p><a routerLink="/">All books</a></p>
  \`,
})
export class BookPage {
  readonly id = input.required({ transform: numberAttribute });
  protected readonly library = inject(Library);
  protected readonly book = computed(() =>
    this.library.books().find((book) => book.id === this.id()),
  );
}`,
      mark: 'transform: numberAttribute',
    },
    {
      path: 'src/app/not-found.ts',
      code: `import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: \`
    <h3>Page not found</h3>
    <p><a routerLink="/">All books</a></p>
  \`,
})
export class NotFound {}`,
    },
  ],
  [
    {
      path: 'src/app/add-book.ts',
      code: `import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Library } from './library';

@Component({
  selector: 'app-add-book',
  imports: [FormField, FormRoot],
  template: \`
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
  \`,
  styles: \`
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
  \`,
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
}`,
      mark: '[formRoot]="book"',
    },
    {
      path: 'src/app/book-list.ts',
      code: `import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AddBook } from './add-book';
import { Library } from './library';
import { ReadCount } from './read-count';

@Component({
  selector: 'app-book-list',
  imports: [AddBook, ReadCount, RouterLink],
  template: \`
    <h3>Reading list</h3>
    <app-read-count />
    <ul>
      @for (book of library.books(); track book.id) {
        <li>
          <a [routerLink]="['/books', book.id]">{{ book.title }}</a> by {{ book.author }}
          @if (library.isRead(book.id)) {
            <b>(read)</b>
          }
        </li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
    <app-add-book />
  \`,
  styles: 'li { margin-block: 12px; }',
})
export class BookList {
  protected readonly library = inject(Library);
}`,
      mark: '<app-add-book />',
    },
  ],
  [
    {
      path: 'public/books.json',
      code: `[
  { "id": 1, "title": "Frankenstein", "author": "Mary Shelley" },
  { "id": 2, "title": "Dracula", "author": "Bram Stoker" },
  { "id": 3, "title": "Emma", "author": "Jane Austen" },
  { "id": 4, "title": "The Time Machine", "author": "H. G. Wells" }
]`,
    },
    {
      path: 'src/app/library.ts',
      code: `import { httpResource } from '@angular/common/http';
import { computed, Service, signal } from '@angular/core';
import { Book } from './book';

@Service()
export class Library {
  readonly file = httpResource<Book[]>(() => 'books.json', { defaultValue: [] });
  private readonly added = signal<Book[]>([]);
  // The books of the file, when there are any to read, and then yours.
  readonly books = computed(() => [
    ...(this.file.hasValue() ? this.file.value() : []),
    ...this.added(),
  ]);

  private readonly readIds = signal<number[]>([]);
  readonly readCount = computed(() => this.readIds().length);

  isRead(id: number) {
    return this.readIds().includes(id);
  }

  toggleRead(id: number) {
    this.readIds.update((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id],
    );
  }

  add(title: string, author: string) {
    // One more than the highest, whatever numbers your file uses.
    const id = Math.max(0, ...this.books().map((book) => book.id)) + 1;
    this.added.update((added) => [...added, { id, title, author }]);
  }
}`,
      mark: 'httpResource<Book[]>',
    },
    {
      path: 'src/app/book-list.ts',
      code: `import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AddBook } from './add-book';
import { Library } from './library';
import { ReadCount } from './read-count';

@Component({
  selector: 'app-book-list',
  imports: [AddBook, ReadCount, RouterLink],
  template: \`
    <h3>Reading list</h3>
    <p role="status">
      @if (library.file.isLoading()) {
        Loading…
      } @else if (library.file.error()) {
        Could not load the books.
      } @else if (library.books().length === 0) {
        No books yet.
      }
    </p>
    <button type="button" (click)="library.file.reload()">Load again</button>
    @if (!library.file.isLoading() && library.file.hasValue()) {
      <app-read-count />
      <ul>
        @for (book of library.books(); track book.id) {
          <li>
            <a [routerLink]="['/books', book.id]">{{ book.title }}</a> by {{ book.author }}
            @if (library.isRead(book.id)) {
              <b>(read)</b>
            }
          </li>
        }
      </ul>
      <app-add-book />
    }
  \`,
  styles:
    'li { margin-block: 12px; } button { margin-block: 8px; font: inherit; min-height: 44px; }',
})
export class BookList {
  protected readonly library = inject(Library);
}`,
      mark: 'library.file.isLoading()',
    },
    {
      path: 'src/app/book-page.ts',
      code: `import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Library } from './library';
import { ReadBox } from './read-box';

@Component({
  selector: 'app-book-page',
  imports: [ReadBox, RouterLink],
  template: \`
    @if (book(); as book) {
      <h3>{{ book.title }}</h3>
      <p>by {{ book.author }}</p>
      <app-read-box
        [bookTitle]="book.title"
        [read]="library.isRead(book.id)"
        (toggled)="library.toggleRead(book.id)"
      />
    } @else if (library.file.isLoading()) {
      <p role="status">Loading…</p>
    } @else if (library.file.error()) {
      <p role="status">Could not load the books.</p>
    } @else {
      <p>There is no such book.</p>
    }
    <p><a routerLink="/">All books</a></p>
  \`,
})
export class BookPage {
  readonly id = input.required({ transform: numberAttribute });
  protected readonly library = inject(Library);
  protected readonly book = computed(() =>
    this.library.books().find((book) => book.id === this.id()),
  );
}`,
      mark: 'library.file.isLoading()',
    },
  ],
];
