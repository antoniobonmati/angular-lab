import { Component, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Shelf } from './shelf';

@Component({
  selector: 'app-describe-your-data',
  imports: [BuildIt, CodeSample, Experiment, Shelf],
  templateUrl: './describe-your-data.html',
  styleUrls: ['../../lesson/lesson.css', '../create-and-run-your-first-app/first-component.css'],
})
export class DescribeYourData {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);

  // What the build says about the first two lines, copied from a real run of "ng build". The
  // spec checks that TypeScript gives these messages for shelf.ts with each line.
  protected readonly wrongType = "TS2322: Type 'string' is not assignable to type 'number'.";
  protected readonly missing =
    "TS2741: Property 'pages' is missing in type '{ title: string; }' but required in type 'Book'.";
  protected readonly refused = [this.wrongType, this.missing].length;

  // shelf.ts, which the stage runs. The spec checks they are the same.
  protected readonly shelfCode = `import { Component } from '@angular/core';

interface Book {
  title: string;
  pages: number;
}

@Component({
  selector: 'app-shelf',
  template: '<p>{{ book.title }}: {{ book.pages }} pages</p>',
})
export class Shelf {
  readonly book: Book = {
    title: 'Emma',
    pages: -5,
  };
}`;

  // Compiled by the spec.
  protected readonly libraryCode = `interface Book {
  title: string;
  pages: number;
  read: boolean;
}

readonly books: Book[] = [
  { title: 'Emma', pages: 474, read: true },
];`;

  // solution/app.ts and solution/app.html, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component } from '@angular/core';

interface Book {
  title: string;
  pages: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly book: Book = { title: 'Emma', pages: 474 };
}`;

  protected readonly solutionTemplate = `<p>{{ book.title }}: {{ book.pages }} pages</p>`;

  protected run(): void {
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
