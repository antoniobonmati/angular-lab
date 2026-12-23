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
import { BooksByAuthor } from './books-by-author';
import { BooksByPlainAuthor } from './books-by-plain-author';

@Component({
  selector: 'app-load-again-when-something-changes',
  imports: [BooksByAuthor, BooksByPlainAuthor, BuildIt, CodeSample, Experiment],
  templateUrl: './load-again-when-something-changes.html',
  styleUrls: ['../../lesson/lesson.css', '../create-and-run-your-first-app/first-component.css'],
})
export class LoadAgainWhenSomethingChanges {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly app = inject(ApplicationRef);
  private readonly view = inject(ChangeDetectorRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  /** Which version is on the stage. */
  protected readonly plain = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new list. 0 before the first run. */
  protected readonly round = signal(0);

  // books-by-author.ts and books-by-plain-author.ts, which the stage runs, without the line that
  // gives them the demo's look. The spec checks they are the same.
  protected readonly signalCode = `import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';

interface Book {
  readonly id: number;
  readonly title: string;
  readonly author: string;
}

@Component({
  selector: 'app-books-by-author',
  template: \`
    <button type="button" class="btn" (click)="author.set('austen')">Only Jane Austen</button>
    <button type="button" class="btn" (click)="author.set('')">All books</button>
    <ul>
      @for (book of books.value(); track book.id) {
        <li>{{ book.title }} by {{ book.author }}</li>
      }
    </ul>
  \`,
})
export class BooksByAuthor {
  protected readonly author = signal('');
  protected readonly books = httpResource<Book[]>(() => \`/api/books?delay=500&q=\${this.author()}\`, {
    defaultValue: [],
  });
}`;

  protected readonly plainCode = `import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

interface Book {
  readonly id: number;
  readonly title: string;
  readonly author: string;
}

@Component({
  selector: 'app-books-by-plain-author',
  template: \`
    <button type="button" class="btn" (click)="author = 'austen'">Only Jane Austen</button>
    <button type="button" class="btn" (click)="author = ''">All books</button>
    <ul>
      @for (book of books.value(); track book.id) {
        <li>{{ book.title }} by {{ book.author }}</li>
      }
    </ul>
  \`,
})
export class BooksByPlainAuthor {
  protected author = '';
  protected readonly books = httpResource<Book[]>(() => \`/api/books?delay=500&q=\${this.author}\`, {
    defaultValue: [],
  });
}`;

  protected readonly paramsCode = `protected readonly books = httpResource<Book[]>(
  () => ({ url: '/api/books', params: { q: this.author() } }),
  { defaultValue: [] },
);`;

  protected readonly oneCode = `readonly id = input.required<string>();

protected readonly book = httpResource<Book>(() => \`/api/books/\${this.id()}\`);`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionFiction = `[
  { "id": 1, "title": "Frankenstein" },
  { "id": 2, "title": "Emma" }
]`;

  protected readonly solutionPoetry = `[
  { "id": 3, "title": "Odes" },
  { "id": 4, "title": "Leaves of Grass" }
]`;

  protected readonly solutionClass = `import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';

interface Book {
  readonly id: number;
  readonly title: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly shelf = signal('fiction');
  protected readonly books = httpResource<Book[]>(() => \`\${this.shelf()}.json\`, {
    defaultValue: [],
  });
}`;

  protected readonly solutionTemplate = `<button type="button" [attr.aria-pressed]="shelf() === 'fiction'" (click)="shelf.set('fiction')">
  Fiction
</button>
<button type="button" [attr.aria-pressed]="shelf() === 'poetry'" (click)="shelf.set('poetry')">
  Poetry
</button>
<ul>
  @for (book of books.value(); track book.id) {
    <li>{{ book.title }}</li>
  }
</ul>`;

  protected setPlain(plain: boolean): void {
    this.plain.set(plain);
    this.round.set(0);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Draws a new list, waits for its four books, and presses its first button. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    this.result.set(null);
    this.round.update((round) => round + 1);
    const round = this.round();
    this.view.detectChanges();
    await this.app.whenStable();
    if (round !== this.round()) return;

    const stage = this.stage().nativeElement;
    stage.querySelector('button')!.click();
    await this.app.whenStable();
    if (round !== this.round()) return;
    this.result.set({ guess, count: stage.querySelectorAll('li').length });
  }
}
