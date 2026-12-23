import {
  afterNextRender,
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
import { BookFinder } from './book-finder';

@Component({
  selector: 'app-search-while-typing',
  imports: [BookFinder, BuildIt, CodeSample, Experiment],
  templateUrl: './search-while-typing.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class SearchWhileTyping {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly app = inject(ApplicationRef);
  private readonly view = inject(ChangeDetectorRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('demo');

  /** The demo asks a server, so it is only drawn in the browser. */
  protected readonly ready = signal(false);
  protected readonly keeps = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  protected readonly running = signal(false);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  constructor() {
    afterNextRender(() => this.ready.set(true));
  }

  protected setKeeps(keeps: boolean): void {
    this.keeps.set(keeps);
    this.guess.set(null);
    this.result.set(null);
    this.running.set(false);
    this.round.update((round) => round + 1);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.result.set(null);
    this.round.update((round) => round + 1);
    const round = this.round();
    this.view.detectChanges();
    this.running.set(true);

    const stage = this.stage().nativeElement;
    const box = stage.querySelector('input')!;
    const type = (text: string) => {
      box.value = text;
      box.dispatchEvent(new Event('input'));
      this.view.detectChanges();
    };
    type('a');
    await this.app.whenStable();
    // The switch or another run has replaced this demo in the meantime.
    if (round !== this.round()) return;
    this.view.detectChanges();
    type('ac');
    this.running.set(false);
    this.result.set({ guess, count: stage.querySelectorAll('li').length });
    this.progress.complete(this.slug());
  }

  protected readonly clearCode = `protected readonly words = signal('');
protected readonly books = httpResource<Book[]>(() =>
  this.words() ? { url: '/api/books', params: { q: this.words() } } : undefined,
);

// In the template:
// <input #box (input)="words.set(box.value.trim())" />
// @for (book of books.hasValue() ? books.value() : []; track book.id)`;

  protected readonly keepCode = `protected readonly results = linkedSignal<
  { loading: boolean; found: Book[] },
  Book[]
>({
  source: () => ({
    loading: this.books.status() === 'loading',
    found: this.books.hasValue() ? this.books.value() : [],
  }),
  // While the next search is on its way, stay with what is on screen.
  computation: ({ loading, found }, previous) =>
    loading ? (previous?.value ?? []) : found,
});`;

  protected readonly statesCode = `<p role="status">
  @if (books.isLoading()) {
    Searching…
  } @else if (books.hasValue() && !books.value().length) {
    No book matches.
  }
</p>
@if (books.error()) {
  <p role="alert">The search failed.</p>
  <button type="button" (click)="books.reload()">Try again</button>
}`;

  protected readonly pauseCode = `private readonly typed = signal('');
protected readonly words = toSignal(
  toObservable(this.typed).pipe(debounceTime(300)),
  { initialValue: '' },
);`;

  // The "Now build it" solution: the source of solution/fruit-search.ts, which
  // build-it.spec.ts runs.
  protected readonly solutionCode = `import { Component, inject, linkedSignal, resource, Service, signal } from '@angular/core';

// Stands for your server: it answers after half a second.
@Service()
export class FruitServer {
  async find(words: string): Promise<string[]> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const all = ['Apple', 'Apricot', 'Banana', 'Cherry'];
    return all.filter((fruit) => fruit.toLowerCase().includes(words.toLowerCase()));
  }
}

@Component({
  selector: 'app-fruit-search',
  template: \`
    <label for="fruit">Search fruit</label>
    <input #box id="fruit" type="search" (input)="words.set(box.value.trim())" />
    <p role="status">
      @if (found.isLoading()) {
        Searching…
      } @else if (words() && !results().length) {
        Nothing matches.
      }
    </p>
    <ul>
      @for (fruit of results(); track fruit) {
        <li>{{ fruit }}</li>
      }
    </ul>
  \`,
})
export class FruitSearch {
  private readonly server = inject(FruitServer);
  protected readonly words = signal('');
  protected readonly found = resource({
    params: () => this.words() || undefined,
    loader: ({ params }) => this.server.find(params),
  });
  protected readonly results = linkedSignal<{ loading: boolean; found: string[] }, string[]>({
    source: () => ({
      loading: this.found.status() === 'loading',
      found: this.found.hasValue() ? this.found.value() : [],
    }),
    computation: ({ loading, found }, previous) => (loading ? (previous?.value ?? []) : found),
  });
}`;
}
