import {
  ApplicationRef,
  ChangeDetectorRef,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { BooksWithStates } from './books-with-states';
import { SimpleBooks } from './simple-books';

/** What the practice server is asked to answer with. */
const ADDRESSES = {
  books: '/api/books?delay=1000',
  none: '/api/books?delay=1000&q=zzz',
  fail: '/api/books?delay=1000&error=500',
};

@Component({
  selector: 'app-loading-empty-and-failed',
  imports: [BooksWithStates, BuildIt, CodeSample, Experiment, SimpleBooks],
  templateUrl: './loading-empty-and-failed.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './loading-empty-and-failed.css',
  ],
})
export class LoadingEmptyAndFailed {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly app = inject(ApplicationRef);
  private readonly view = inject(ChangeDetectorRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  /** Which version is on the stage. */
  protected readonly handled = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; answer: number } | null>(null);
  /** A new number draws a new list. 0 before the first run. */
  protected readonly round = signal(0);
  protected readonly server = signal<keyof typeof ADDRESSES>('books');
  protected readonly url = computed(() => ADDRESSES[this.server()]);

  // simple-books.ts and books-with-states.ts, which the stage runs, without the line that gives
  // them the demo's look. The spec checks they are the same.
  protected readonly simpleCode = `import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

interface Book {
  readonly id: number;
  readonly title: string;
}

@Component({
  selector: 'app-simple-books',
  template: \`
    <ul>
      @for (book of books.value(); track book.id) {
        <li>{{ book.title }}</li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
  \`,
})
export class SimpleBooks {
  protected readonly books = httpResource<Book[]>(() => '/api/books?delay=1000', {
    defaultValue: [],
  });
}`;

  protected readonly statesCode = `import { httpResource } from '@angular/common/http';
import { Component, input } from '@angular/core';

interface Book {
  readonly id: number;
  readonly title: string;
}

@Component({
  selector: 'app-books-with-states',
  template: \`
    <p role="status">
      @if (books.isLoading()) {
        Loading…
      } @else if (books.error()) {
        Could not load the books.
      } @else if (books.value().length === 0) {
        No books yet.
      }
    </p>
    <ul>
      @if (books.hasValue()) {
        @for (book of books.value(); track book.id) {
          <li>{{ book.title }}</li>
        }
      }
    </ul>
    <button type="button" class="btn" (click)="books.reload()">Load again</button>
  \`,
})
export class BooksWithStates {
  readonly url = input.required<string>();
  protected readonly books = httpResource<Book[]>(() => this.url(), { defaultValue: [] });
}`;

  protected readonly orderCode = `@if (books.isLoading()) {
  Loading…
} @else if (books.error()) {
  Could not load the books.
} @else if (books.value().length === 0) {
  No books yet.
}`;

  protected readonly retryCode = `<button type="button" (click)="books.reload()">Load again</button>`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionClass = `import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

interface Book {
  readonly id: number;
  readonly title: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly books = httpResource<Book[]>(() => 'books.json', {
    defaultValue: [],
  });
}`;

  protected readonly solutionTemplate = `<h1>My books</h1>
<p role="status">
  @if (books.isLoading()) {
    Loading…
  } @else if (books.error()) {
    Could not load the books.
  } @else if (books.value().length === 0) {
    No books yet.
  }
</p>
<ul>
  @if (books.hasValue()) {
    @for (book of books.value(); track book.id) {
      <li>{{ book.title }}</li>
    }
  }
</ul>
<button type="button" (click)="books.reload()">Load again</button>`;

  protected setHandled(handled: boolean): void {
    this.handled.set(handled);
    this.round.set(0);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Draws a new list and reads what it says before the server has answered. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    this.result.set(null);
    this.server.set('books');
    this.round.update((round) => round + 1);
    const round = this.round();
    this.view.detectChanges();

    const text = this.stage().nativeElement.textContent!;
    // The numbers of the three answers in the question.
    const answer = text.includes('Loading…') ? 1 : text.includes('No books yet.') ? 2 : 3;
    await this.app.whenStable();
    if (round !== this.round()) return;
    this.result.set({ guess, answer });
  }
}
