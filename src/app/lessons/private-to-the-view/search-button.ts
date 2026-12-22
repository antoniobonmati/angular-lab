import { Component, inject } from '@angular/core';
import { SearchState } from './search-state';

@Component({
  selector: 'app-search-button',
  template:
    '<button type="button" (click)="state.search()">Search ({{ state.searches() }})</button>',
})
export class SearchButton {
  protected readonly state = inject(SearchState);
}
