import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { OwnFormatShopCard, ShopCard } from './demo';
import { InDepth } from './in-depth';

const OWN_FORMAT = '{ provide: PRICE_FORMAT, useFactory: priceFormat },';

@Component({
  selector: 'app-inject-a-non-class',
  imports: [BuildIt, CodeSample, Experiment, InDepth, OwnFormatShopCard, ShopCard],
  templateUrl: './inject-a-non-class.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class InjectANonClass {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly demo = viewChild<ShopCard | OwnFormatShopCard>('demo');

  protected readonly ownFormat = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly asked = signal<number | null>(null);

  /** How many of the three prices really came out in dollars. */
  protected readonly count = computed(() => {
    const tags = this.demo()?.tags();
    return tags?.length ? tags.filter((tag) => tag.inDollars).length : null;
  });

  protected readonly tokensCode = `export const CURRENCY = new InjectionToken<string>('CURRENCY', {
  factory: () => 'EUR',
});

export function priceFormat(): (amount: number) => string {
  const currency = inject(CURRENCY);
  return (amount) => \`\${amount} \${currency}\`;
}

export const PRICE_FORMAT = new InjectionToken('PRICE_FORMAT', {
  factory: priceFormat,
});`;

  protected readonly cardMark = computed(() =>
    this.ownFormat() ? OWN_FORMAT : "{ provide: CURRENCY, useValue: 'USD' },",
  );

  protected readonly cardCode = computed(
    () => `@Component({
  selector: 'app-shop-card',
  imports: [PriceTag],
  providers: [
    { provide: CURRENCY, useValue: 'USD' },${this.ownFormat() ? `\n    ${OWN_FORMAT}` : ''}
  ],
  templateUrl: './shop-card.html',
})
export class ShopCard {}

export class PriceTag {
  readonly amount = input.required<number>();
  protected readonly format = inject(PRICE_FORMAT);
}`,
  );

  // The "Now build it" solution: the source of list-config.ts, side-panel.ts and list-page.ts.
  // build-it.spec.ts runs those files and checks that this is the same code.
  protected readonly configCode = `export interface ListConfig {
  readonly url: string;
  readonly pageSize: number;
}

export const LIST_CONFIG = new InjectionToken<ListConfig>('LIST_CONFIG', {
  factory: () => ({ url: '/api/books', pageSize: 20 }),
});

@Component({
  selector: 'app-list-info',
  template: '<p>{{ config.pageSize }} per page from {{ config.url }}</p>',
})
export class ListInfo {
  protected readonly config = inject(LIST_CONFIG);
}`;

  protected readonly panelCode = `@Component({
  selector: 'app-side-panel',
  imports: [ListInfo],
  providers: [
    {
      provide: LIST_CONFIG,
      useFactory: (): ListConfig => ({
        ...inject(LIST_CONFIG, { skipSelf: true }),
        pageSize: 5,
      }),
    },
  ],
  template: '<app-list-info />',
})
export class SidePanel {}`;

  protected readonly pageCode = `@Component({
  selector: 'app-list-page',
  imports: [ListInfo, SidePanel],
  template: \`
    <app-list-info />
    <app-side-panel />
  \`,
})
export class ListPage {}`;

  protected readonly solutionLine = '...inject(LIST_CONFIG, { skipSelf: true }),';

  protected setOwnFormat(ownFormat: boolean): void {
    this.ownFormat.set(ownFormat);
    this.guess.set(null);
    this.asked.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.asked.set(guess);
    this.progress.complete(this.slug());
  }
}
