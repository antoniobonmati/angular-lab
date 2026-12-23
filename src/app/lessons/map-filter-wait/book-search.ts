import { Component, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, filter, map, Subject } from 'rxjs';

@Component({
  selector: 'app-book-search',
  template: `
    <label for="words">Search</label>
    <input #box id="words" type="search" (input)="typed.next(box.value)" />
    <ul>
      @for (word of searches(); track $index) {
        <li>Searched for “{{ word }}”</li>
      }
    </ul>
  `,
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
}
