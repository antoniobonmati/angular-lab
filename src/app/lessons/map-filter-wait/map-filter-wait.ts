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
import { SearchBox } from './search-box';

@Component({
  selector: 'app-map-filter-wait',
  imports: [BuildIt, CodeSample, Experiment, SearchBox],
  templateUrl: './map-filter-wait.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class MapFilterWait {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required(SearchBox);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly piped = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  protected readonly running = signal(false);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setPiped(piped: boolean): void {
    this.piped.set(piped);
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
    const demo = this.demo();
    const box = this.stage().nativeElement.querySelector('input')!;
    const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    for (const text of ['e', 'em', 'emm', 'emma']) {
      box.value = text;
      box.dispatchEvent(new Event('input'));
      await pause(100);
      // The switch or another run has replaced this demo in the meantime.
      if (round !== this.round()) return;
    }
    // Longer than the box waits before it searches.
    await pause(500);
    if (round !== this.round()) return;
    this.running.set(false);
    this.result.set({ guess, count: demo.searches().length });
    this.progress.complete(this.slug());
  }

  protected readonly rawCode = `// <input #box (input)="typed.next(box.value)" />
this.typed
  .pipe(takeUntilDestroyed(this.destroyRef))
  .subscribe((word) => this.search(word));`;

  protected readonly pipedCode = `this.typed
  .pipe(
    map((text) => text.trim().toLowerCase()),
    debounceTime(300),
    filter((word) => word.length >= 2),
    distinctUntilChanged(),
    takeUntilDestroyed(this.destroyRef),
  )
  .subscribe((word) => this.search(word));`;

  protected readonly orderCode = `// Typed “em”, then deleted back to “e” at once.
filter((word) => word.length >= 2), // “e” stops here…
debounceTime(300), // …so “em” is still waiting, and is searched.`;

  protected readonly formCode = `form(this.model, (path) => {
  debounce(path.search, 300);
});`;

  // The "Now build it" solution: the source of book-search.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly solutionCode = `@Component({
  selector: 'app-book-search',
  template: \`
    <label for="words">Search</label>
    <input #box id="words" type="search" (input)="typed.next(box.value)" />
    <ul>
      @for (word of searches(); track $index) {
        <li>Searched for “{{ word }}”</li>
      }
    </ul>
  \`,
})
export class BookSearch {
  protected readonly typed = new Subject<string>();
  protected readonly searches = signal<readonly string[]>([]);

  constructor() {
    this.typed
      .pipe(
        map((text) => text.trim()),
        debounceTime(500),
        filter((word) => word.length >= 3),
        distinctUntilChanged(),
        takeUntilDestroyed(),
      )
      .subscribe((word) => this.searches.update((searches) => [...searches, word]));
  }
}`;
}
