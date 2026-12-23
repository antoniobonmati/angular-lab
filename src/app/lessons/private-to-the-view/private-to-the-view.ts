import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { OpenDemo, PrivateDemo } from './demo';
import { InDepth } from './in-depth';

const VIEW_ONLY = 'viewProviders: [FilterStore],';
const OPEN = 'providers: [FilterStore],';

@Component({
  selector: 'app-private-to-the-view',
  imports: [BuildIt, CodeSample, Experiment, InDepth, OpenDemo, PrivateDemo],
  templateUrl: './private-to-the-view.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class PrivateToTheView {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly demo = viewChild<PrivateDemo | OpenDemo>('demo');

  protected readonly viewOnly = signal(true);
  protected readonly guess = signal<number | null>(null);
  /** The run on the stage: its prediction, and a number that makes each run a new card. */
  protected readonly asked = signal<{ guess: number; run: number } | null>(null);
  private runs = 0;

  /** How many different stores the card and its badges really got. */
  protected readonly count = computed(() => {
    const stores = this.demo()?.stores();
    return stores && new Set(stores).size;
  });

  protected readonly providersLine = computed(() => (this.viewOnly() ? VIEW_ONLY : OPEN));

  protected readonly cardCode = computed(
    () => `@Component({
  selector: 'app-card',
  imports: [FilterBadge],
  ${this.providersLine()}
  template: \`
    <app-filter-badge />
    <ng-content />
  \`,
})
export class Card {
  readonly filters = inject(FilterStore);
}`,
  );

  protected readonly pageCode = `<!-- in the page's template -->
<app-card>
  <app-filter-badge />
</app-card>`;

  protected readonly badgeCode = `@Service()
export class FilterStore {
  readonly count = signal(0);
}

export class FilterBadge {
  readonly filters = inject(FilterStore);
}`;

  // The "Now build it" solution: the source of the four files. build-it.spec.ts runs them and
  // checks that this is the same code.
  protected readonly stateCode = `@Service()
export class SearchState {
  readonly searches = signal(0);

  search(): void {
    this.searches.update((searches) => searches + 1);
  }
}`;

  protected readonly buttonCode = `@Component({
  selector: 'app-search-button',
  template:
    '<button type="button" (click)="state.search()">Search ({{ state.searches() }})</button>',
})
export class SearchButton {
  protected readonly state = inject(SearchState);
}`;

  protected readonly panelCode = `@Component({
  selector: 'app-search-panel',
  imports: [SearchButton],
  viewProviders: [SearchState],
  template: \`
    <app-search-button />
    <ng-content />
  \`,
})
export class SearchPanel {}`;

  protected readonly searchPageCode = `@Component({
  selector: 'app-search-page',
  imports: [SearchButton, SearchPanel],
  template: \`
    <app-search-panel>
      <app-search-button />
    </app-search-panel>
  \`,
})
export class SearchPage {}`;

  protected readonly solutionLine = 'viewProviders: [SearchState],';

  protected setViewOnly(viewOnly: boolean): void {
    this.viewOnly.set(viewOnly);
    this.guess.set(null);
    this.asked.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.asked.set({ guess, run: ++this.runs });
    this.progress.complete(this.slug());
  }
}
