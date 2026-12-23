// The same three prices, through a pipe that can also ask for the currency itself.
import { Component, inject, Pipe, PipeTransform, Service, signal } from '@angular/core';

@Service({ autoProvided: false })
export class Currency {
  readonly sign = signal('€');

  change(): void {
    this.sign.update((sign) => (sign === '€' ? '£' : '€'));
  }
}

@Pipe({ name: 'price' })
export class PricePipe implements PipeTransform {
  private readonly currency = inject(Currency);

  transform(amount: number, sign = this.currency.sign()): string {
    return `${sign}${amount}`;
  }
}

/** The template gives the pipe the amount only. */
@Component({
  selector: 'app-asking-shop',
  imports: [PricePipe],
  providers: [Currency],
  template: `
    <p class="selling">Selling in {{ currency.sign() }}</p>
    <ul>
      <li>
        Tea <output>{{ 4 | price }}</output>
      </li>
      <li>
        Coffee <output>{{ 6 | price }}</output>
      </li>
      <li>
        Cake <output>{{ 9 | price }}</output>
      </li>
    </ul>
    <button type="button" class="btn" (click)="currency.change()">Change currency</button>
  `,
  styleUrl: './shop.css',
})
export class AskingShop {
  readonly currency = inject(Currency);
}

/** The template gives the pipe the amount and the currency. */
@Component({
  selector: 'app-passing-shop',
  imports: [PricePipe],
  providers: [Currency],
  template: `
    <p class="selling">Selling in {{ currency.sign() }}</p>
    <ul>
      <li>
        Tea <output>{{ 4 | price: currency.sign() }}</output>
      </li>
      <li>
        Coffee <output>{{ 6 | price: currency.sign() }}</output>
      </li>
      <li>
        Cake <output>{{ 9 | price: currency.sign() }}</output>
      </li>
    </ul>
    <button type="button" class="btn" (click)="currency.change()">Change currency</button>
  `,
  styleUrl: './shop.css',
})
export class PassingShop {
  readonly currency = inject(Currency);
}
