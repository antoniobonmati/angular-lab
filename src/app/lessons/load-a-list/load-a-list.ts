import {
  ApplicationRef,
  ChangeDetectorRef,
  Component,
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
import { BookList } from './book-list';

@Component({
  selector: 'app-load-a-list',
  imports: [BookList, BuildIt, CodeSample, Experiment],
  templateUrl: './load-a-list.html',
  styleUrls: ['../../lesson/lesson.css', '../create-and-run-your-first-app/first-component.css'],
})
export class LoadAList {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly app = inject(ApplicationRef);
  private readonly view = inject(ChangeDetectorRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new list, which asks the server again. 0 before the first run. */
  protected readonly round = signal(0);

  // book-list.ts, which the stage runs, without the line that gives it the demo's look. The spec
  // checks they are the same.
  protected readonly listCode = `import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

interface Book {
  readonly id: number;
  readonly title: string;
}

@Component({
  selector: 'app-book-list',
  template: \`
    <p class="count">Books: {{ books.value().length }}</p>
    <ul>
      @for (book of books.value(); track book.id) {
        <li>{{ book.title }}</li>
      }
    </ul>
  \`,
})
export class BookList {
  protected readonly books = httpResource<Book[]>(() => '/api/books?delay=1000', {
    defaultValue: [],
  });
}`;

  // The first two books of GET /api/books. The spec checks that the server sends them.
  protected readonly jsonCode = `[
  { "id": 1, "title": "Frankenstein", "author": "Mary Shelley", "read": true },
  { "id": 2, "title": "Dracula", "author": "Bram Stoker", "read": false }
]`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionData = `[
  { "id": 1, "title": "Frankenstein" },
  { "id": 2, "title": "Dracula" },
  { "id": 3, "title": "Emma" }
]`;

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
<ul>
  @for (book of books.value(); track book.id) {
    <li>{{ book.title }}</li>
  }
</ul>`;

  /** Draws a new list, counts its books at once, and waits for the answer. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    this.result.set(null);
    this.round.update((round) => round + 1);
    const round = this.round();
    this.view.detectChanges();

    const count = this.stage().nativeElement.querySelectorAll('li').length;
    await this.app.whenStable();
    // Another run has drawn a new list in the meantime.
    if (round !== this.round()) return;
    this.result.set({ guess, count });
  }
}
