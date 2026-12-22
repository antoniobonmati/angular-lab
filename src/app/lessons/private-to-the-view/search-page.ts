import { Component } from '@angular/core';
import { SearchButton } from './search-button';
import { SearchPanel } from './search-panel';

@Component({
  selector: 'app-search-page',
  imports: [SearchButton, SearchPanel],
  template: `
    <app-search-panel>
      <app-search-button />
    </app-search-panel>
  `,
})
export class SearchPage {}
