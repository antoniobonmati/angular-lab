// The demo's search box. What is typed goes into a stream, used raw or piped.
import { Component, DestroyRef, inject, input, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, filter, map, Subject } from 'rxjs';

@Component({
  selector: 'app-search-box',
  template: `
    <div class="field">
      <label for="book-search">Search books</label>
      <input
        #box
        id="book-search"
        type="search"
        autocomplete="off"
        (input)="typed.next(box.value)"
      />
    </div>
    <p>
      Searches started: <output>{{ searches().length }}</output>
    </p>
    <ol aria-label="Searches">
      @for (word of searches(); track $index) {
        <li>Search for “{{ word }}”</li>
      }
    </ol>
  `,
  styleUrls: [
    '../when-should-the-error-appear/demo-form.css',
    '../what-is-a-stream/demo-stream.css',
  ],
})
export class SearchBox implements OnInit {
  readonly piped = input(false);
  readonly searches = signal<readonly string[]>([]);

  protected readonly typed = new Subject<string>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const words$ = this.piped()
      ? this.typed.pipe(
          map((text) => text.trim().toLowerCase()),
          debounceTime(300),
          filter((word) => word.length >= 2),
          distinctUntilChanged(),
        )
      : this.typed;
    words$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((word) => this.searches.update((searches) => [...searches, word]));
  }
}
