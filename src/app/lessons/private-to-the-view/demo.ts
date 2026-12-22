// A card that provides a store, a badge written in its template and a badge the page projects
// into it. Twice: once with viewProviders, once with providers.
import { ApplicationRef, Component, computed, inject, input, viewChild } from '@angular/core';
import { FilterStore } from './filter-store';

/** Says whether a store is the one the whole app shares. Call it in an injection context. */
function whose(store: FilterStore): string {
  return store === inject(ApplicationRef).injector.get(FilterStore)
    ? 'root’s store'
    : 'the card’s store';
}

@Component({
  selector: 'app-filter-badge',
  templateUrl: './filter-badge.html',
  styleUrl: './filter-badge.css',
})
export class FilterBadge {
  readonly name = input.required<string>();
  readonly store = inject(FilterStore);
  protected readonly uses = whose(this.store);
}

@Component({
  selector: 'app-private-card',
  imports: [FilterBadge],
  viewProviders: [FilterStore],
  templateUrl: './filter-card.html',
  styleUrl: './filter-card.css',
})
export class PrivateCard {
  readonly store = inject(FilterStore);
  readonly inside = viewChild(FilterBadge);
  protected readonly uses = whose(this.store);
}

@Component({
  selector: 'app-open-card',
  imports: [FilterBadge],
  providers: [FilterStore],
  templateUrl: './filter-card.html',
  styleUrl: './filter-card.css',
})
export class OpenCard {
  readonly store = inject(FilterStore);
  readonly inside = viewChild(FilterBadge);
  protected readonly uses = whose(this.store);
}

/** The three stores a card and its two badges received, once all of them exist. */
function storesOf(card?: PrivateCard | OpenCard, projected?: FilterBadge) {
  const inside = card?.inside();
  return card && inside && projected ? [card.store, inside.store, projected.store] : undefined;
}

// The "page": it writes the projected badge between the card's tags, in its own template.

@Component({
  selector: 'app-private-demo',
  imports: [PrivateCard, FilterBadge],
  template: `
    <app-private-card data-card>
      <app-filter-badge data-badge="projected" name="Projected badge" />
    </app-private-card>
  `,
})
export class PrivateDemo {
  private readonly card = viewChild(PrivateCard);
  private readonly projected = viewChild(FilterBadge);
  readonly stores = computed(() => storesOf(this.card(), this.projected()));
}

@Component({
  selector: 'app-open-demo',
  imports: [OpenCard, FilterBadge],
  template: `
    <app-open-card data-card>
      <app-filter-badge data-badge="projected" name="Projected badge" />
    </app-open-card>
  `,
})
export class OpenDemo {
  private readonly card = viewChild(OpenCard);
  private readonly projected = viewChild(FilterBadge);
  readonly stores = computed(() => storesOf(this.card(), this.projected()));
}
