import {
  afterRenderEffect,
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
import { BookCard } from './book-card';

@Component({
  selector: 'app-a-value-that-may-be-missing',
  imports: [BookCard, BuildIt, CodeSample, Experiment],
  templateUrl: './a-value-that-may-be-missing.html',
  styleUrls: ['../../lesson/lesson.css', '../create-and-run-your-first-app/first-component.css'],
})
export class AValueThatMayBeMissing {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** Which of the three the page turned out to show. */
  protected readonly shown = signal<number | null>(null);

  // What the build says, copied from a real run of "ng build". The spec checks that TypeScript
  // gives it for book-card.ts with this line.
  protected readonly loudCode = `readonly loud =
  this.book.subtitle.toUpperCase();`;
  protected readonly message = "TS2532: Object is possibly 'undefined'.";

  // book-card.ts, which the stage runs. The spec checks they are the same.
  protected readonly cardCode = `import { Component } from '@angular/core';

interface Book {
  title: string;
  subtitle?: string;
}

@Component({
  selector: 'app-book-card',
  template: \`
    <p>Title: {{ book.title }}</p>
    <p>Subtitle: {{ book.subtitle }}</p>
  \`,
})
export class BookCard {
  readonly book: Book = { title: 'Emma' };
}`;

  // handled.html, rendered by the spec.
  protected readonly handledCode = `<p>{{ book().subtitle ?? 'No subtitle' }}</p>
<p>{{ book().subtitle?.toUpperCase() }}</p>
@if (book().subtitle; as subtitle) {
  <p>{{ subtitle.toUpperCase() }}</p>
}`;

  // solution/app.ts and solution/app.html, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component } from '@angular/core';

interface Book {
  title: string;
  author?: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly books: Book[] = [
    { title: 'Emma', author: 'Jane Austen' },
    { title: 'Beowulf' },
  ];
}`;

  protected readonly solutionTemplate = `<ul>
  @for (book of books; track book.title) {
    <li>{{ book.title }}, by {{ book.author ?? 'Unknown author' }}</li>
  }
</ul>`;

  constructor() {
    // Runs after Angular has drawn the page, and only in the browser.
    afterRenderEffect({
      read: () => {
        if (this.predicted() === null) return;
        const line = this.page().nativeElement.querySelector('app-book-card p:last-child');
        const after = line?.textContent.replace('Subtitle:', '').trim();
        this.shown.set(after ? 1 : 2);
      },
    });
  }

  protected run(): void {
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
