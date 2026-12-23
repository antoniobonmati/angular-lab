// A price board that a server renders, with three cards it leaves asleep.
import { APP_ID, Component, signal, ViewEncapsulation } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { PriceCard } from './price-card';
import { Woken } from './woken';

@Component({
  selector: 'app-price-board',
  imports: [PriceCard],
  template: `
    <button type="button" class="btn raise" (click)="raise()">Raise every price by 1 €</button>
    <p>
      Price of each today: <output class="today">{{ price() }}</output> €
    </p>
    @defer (hydrate on interaction) {
      <app-price-card name="Tea" [price]="price()" />
    }
    @defer (hydrate on interaction) {
      <app-price-card name="Coffee" [price]="price()" />
    }
    @defer (hydrate on interaction) {
      <app-price-card name="Juice" [price]="price()" />
    }
  `,
  // Global, so the server's HTML carries no style attributes of one particular build.
  encapsulation: ViewEncapsulation.None,
  styles: `
    app-price-board app-price-card {
      display: block;
      margin-top: 10px;
      padding: 10px 12px;
      border: 2px solid var(--line);
      border-radius: 12px;
    }
  `,
})
export class PriceBoard {
  protected readonly price = signal(3);

  protected raise(): void {
    this.price.update((price) => price + 1);
  }
}

/** The providers of the board's application, the same on the server and in the browser. */
export function boardProviders() {
  return [{ provide: APP_ID, useValue: 'price-board' }, provideClientHydration(), Woken];
}
