import { Service, signal } from '@angular/core';

@Service()
export class SearchState {
  readonly searches = signal(0);

  search(): void {
    this.searches.update((searches) => searches + 1);
  }
}
