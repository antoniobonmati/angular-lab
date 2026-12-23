import { Component, signal } from '@angular/core';
import { disabled, form, FormField, max, min } from '@angular/forms/signals';
import { Stepper } from './stepper';

@Component({
  selector: 'app-order',
  imports: [FormField, Stepper],
  template: `
    <app-stepper [formField]="order.copies" />
    <label><input type="checkbox" [formField]="order.soldOut" /> Sold out</label>
  `,
})
export class Order {
  private readonly model = signal({ copies: 1, soldOut: false });

  readonly order = form(this.model, (path) => {
    min(path.copies, 1);
    max(path.copies, 5);
    disabled(path.copies, { when: ({ valueOf }) => valueOf(path.soldOut) });
  });
}
