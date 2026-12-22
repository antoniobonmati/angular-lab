import { Component } from '@angular/core';
import { SearchButton } from './search-button';
import { SearchState } from './search-state';

@Component({
  selector: 'app-search-panel',
  imports: [SearchButton],
  viewProviders: [SearchState],
  template: `
    <app-search-button />
    <ng-content />
  `,
})
export class SearchPanel {}
