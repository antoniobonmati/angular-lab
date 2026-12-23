import {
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
import { FUNCTIONS, PriceList, Stopwatch } from './demo';
import { InDepth } from './in-depth';

interface Row {
  readonly name: string;
  /** For how many books it ran, or 0. */
  readonly books: number;
  readonly ms: string;
}

interface Result {
  readonly guess: number;
  readonly prepared: boolean;
  readonly rows: readonly Row[];
  /** How many of the three functions ran. */
  readonly count: number;
}

@Component({
  selector: 'app-find-what-is-slow-first',
  imports: [BuildIt, CodeSample, Experiment, InDepth, PriceList],
  providers: [Stopwatch],
  templateUrl: './find-what-is-slow-first.html',
  styleUrls: ['../../lesson/lesson.css', './find-what-is-slow-first.css'],
})
export class FindWhatIsSlowFirst {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly watch = inject(Stopwatch);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly prepared = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<Result | null>(null);

  protected setPrepared(prepared: boolean): void {
    this.prepared.set(prepared);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Selects one book, renders, and reads which of the functions ran. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    // Whatever was waiting to render is done with before the measurement starts.
    this.view.detectChanges();
    this.watch.reset();
    this.demo().nativeElement.querySelector<HTMLElement>('button.next')!.click();
    this.view.detectChanges();

    const rows = FUNCTIONS.map((name) => {
      const timing = this.watch.read(name);
      return { name, books: timing?.books.size ?? 0, ms: (timing?.ms ?? 0).toFixed(1) };
    });
    const count = rows.filter((row) => row.books).length;
    this.result.set({ guess, prepared: this.prepared(), rows, count });
    this.progress.complete(this.slug());
  }

  protected readonly templateCode = `@for (book of books(); track book.id) {
  <li>{{ book.title }} {{ priceLabel(book) }}</li>
}

// Runs for all 200 books, every time this template runs.
priceLabel(book: Book): string {
  return new Intl.NumberFormat('en-IE', options).format(book.price);
}`;

  protected readonly computedCode = `private readonly format = new Intl.NumberFormat('en-IE', options);

// Runs again only when bookList() changes.
readonly books = computed(() =>
  this.bookList().map((book) => ({ ...book, label: this.format.format(book.price) })),
);

// template: <li>{{ book.title }} {{ book.label }}</li>`;

  // The "Now build it" solution: the source of labelled-list.ts. build-it.spec.ts runs that file
  // and checks that this is the same code.
  protected readonly labelledListCode = `const DRINKS = [
  { name: 'Tea', price: 2 },
  { name: 'Coffee', price: 3 },
  { name: 'Juice', price: 4 },
];

function label(drink: (typeof DRINKS)[number]): string {
  console.count('label');
  return \`\${drink.name}: \${drink.price} €\`;
}

@Component({
  selector: 'app-labelled-list',
  template: \`
    <ul>
      @for (row of rows(); track row) {
        <li [attr.aria-current]="row === selected()">{{ row }}</li>
      }
    </ul>
    <button type="button" (click)="selectNext()">Select the next one</button>
  \`,
  styles: '[aria-current="true"] { font-weight: bold; }',
})
export class LabelledList {
  private readonly drinks = signal(DRINKS);
  private readonly index = signal(0);
  // Built once for each list, not once for each render.
  protected readonly rows = computed(() => this.drinks().map(label));
  protected readonly selected = computed(() => this.rows()[this.index()]);

  protected selectNext(): void {
    this.index.update((index) => (index + 1) % this.rows().length);
  }
}`;
}
