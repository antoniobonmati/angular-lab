// A string and a function, injected. A card changes the string for itself.
import { Component, inject, InjectionToken, input, viewChildren } from '@angular/core';

export const CURRENCY = new InjectionToken<string>('CURRENCY', { factory: () => 'EUR' });

export function priceFormat(): (amount: number) => string {
  const currency = inject(CURRENCY);
  return (amount) => `${amount} ${currency}`;
}

export const PRICE_FORMAT = new InjectionToken('PRICE_FORMAT', { factory: priceFormat });

@Component({
  selector: 'app-price-tag',
  template: '{{ format(amount()) }}',
  host: { '[attr.data-price]': 'amount()' },
  styles: `
    :host {
      display: block;
      padding: 8px 16px;
      border: 2px solid var(--line);
      border-radius: 10px;
      font-size: 1.2rem;
      font-weight: 700;
    }
  `,
})
export class PriceTag {
  readonly amount = input.required<number>();
  protected readonly format = inject(PRICE_FORMAT);
  readonly inDollars = this.format(0).endsWith('USD');
}

const TEMPLATE = `
  <p data-currency>The card itself injects: <b>{{ currency }}</b></p>
  <div class="tags">
    <app-price-tag [amount]="5" />
    <app-price-tag [amount]="12" />
    <app-price-tag [amount]="20" />
  </div>
`;

const STYLES = `
  :host {
    display: grid;
    gap: 12px;
    padding: 14px;
    border: 2px solid var(--line);
    border-radius: 14px;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
`;

@Component({
  selector: 'app-shop-card',
  imports: [PriceTag],
  providers: [{ provide: CURRENCY, useValue: 'USD' }],
  template: TEMPLATE,
  styles: STYLES,
})
export class ShopCard {
  protected readonly currency = inject(CURRENCY);
  readonly tags = viewChildren(PriceTag);
}

@Component({
  selector: 'app-own-format-shop-card',
  imports: [PriceTag],
  providers: [
    { provide: CURRENCY, useValue: 'USD' },
    { provide: PRICE_FORMAT, useFactory: priceFormat },
  ],
  template: TEMPLATE,
  styles: STYLES,
})
export class OwnFormatShopCard {
  protected readonly currency = inject(CURRENCY);
  readonly tags = viewChildren(PriceTag);
}
