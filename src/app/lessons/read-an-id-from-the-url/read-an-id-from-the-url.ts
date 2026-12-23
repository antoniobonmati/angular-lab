import { Component, inject, input, signal, viewChild } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { DemoRouter } from '../../lesson/demo-router/demo-router';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { numberRoutes, textRoutes } from './app.routes';

@Component({
  selector: 'app-read-an-id-from-the-url',
  imports: [BuildIt, CodeSample, DemoRouter, Experiment],
  templateUrl: './read-an-id-from-the-url.html',
  styleUrls: ['../../lesson/lesson.css', '../create-and-run-your-first-app/first-component.css'],
})
export class ReadAnIdFromTheUrl {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly demo = viewChild.required(DemoRouter);

  protected readonly textRoutes = textRoutes;
  protected readonly numberRoutes = numberRoutes;
  /** Which page is on the stage. */
  protected readonly asNumber = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; next: number } | null>(null);

  protected readonly routesCode = `export const routes: Routes = [
  { path: '', component: BookList },
  { path: 'books/:id', component: BookPage },
];`;

  // book-page-text.ts and book-page-number.ts, which the stage runs, without the line that gives
  // them the demo's look. The spec checks they are the same.
  protected readonly textCode = `import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-book-page',
  imports: [RouterLink],
  template: \`
    <p>This is book {{ id() }}.</p>
    <p class="next">The next one is book {{ id() + 1 }}.</p>
    <p><a routerLink="/">All books</a></p>
  \`,
})
export class BookPage {
  readonly id = input.required<string>();
}`;

  protected readonly numberCode = `import { Component, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-numbered-book-page',
  imports: [RouterLink],
  template: \`
    <p>This is book {{ id() }}.</p>
    <p class="next">The next one is book {{ id() + 1 }}.</p>
    <p><a routerLink="/">All books</a></p>
  \`,
})
export class BookPage {
  readonly id = input.required({ transform: numberAttribute });
}`;

  protected readonly configCode = `providers: [
  provideRouter(routes, withComponentInputBinding()),
]`;

  protected readonly linkCode = `<a routerLink="/books/2">Book 2</a>

<!-- Or built from a value: -->
<a [routerLink]="['/books', book.id]">{{ book.title }}</a>`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionConfig = `import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
  ],
};`;

  protected readonly solutionRoutes = `import { Routes } from '@angular/router';
import { BookList } from './book-list';
import { BookPage } from './book-page';

export const routes: Routes = [
  { path: '', component: BookList },
  { path: 'books/:id', component: BookPage },
];`;

  protected readonly solutionBooks = `export interface Book {
  readonly id: number;
  readonly title: string;
}

export const BOOKS: readonly Book[] = [
  { id: 1, title: 'Frankenstein' },
  { id: 2, title: 'Dracula' },
  { id: 3, title: 'Emma' },
];`;

  protected readonly solutionList = `import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BOOKS } from './books';

@Component({
  selector: 'app-book-list',
  imports: [RouterLink],
  template: \`
    <ul>
      @for (book of books; track book.id) {
        <li>
          <a [routerLink]="['/books', book.id]">{{ book.title }}</a>
        </li>
      }
    </ul>
  \`,
})
export class BookList {
  protected readonly books = BOOKS;
}`;

  protected readonly solutionPage = `import { Component, computed, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BOOKS } from './books';

@Component({
  selector: 'app-book-page',
  imports: [RouterLink],
  template: \`
    @if (book(); as book) {
      <h1>{{ book.title }}</h1>
    } @else {
      <h1>No book {{ id() }}.</h1>
    }
    <a routerLink="/">All books</a>
  \`,
})
export class BookPage {
  readonly id = input.required({ transform: numberAttribute });
  protected readonly book = computed(() => BOOKS.find((book) => book.id === this.id()));
}`;

  protected readonly solutionTemplate = `<router-outlet />`;

  protected setAsNumber(asNumber: boolean): void {
    this.asNumber.set(asNumber);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Opens book 2 from the list, and reads the number of the next one. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    this.result.set(null);

    const demo = this.demo();
    await demo.ready;
    // After an earlier run the demo is on a book: go back to the list first.
    if (demo.element.querySelector('.next')) await demo.press('a[href$="#/"]');
    await demo.press('a[href$="#/books/2"]');
    const line = demo.element.querySelector('.next')!.textContent!;
    this.result.set({ guess, next: Number(/(\d+)\.\s*$/.exec(line)![1]) });
  }
}
