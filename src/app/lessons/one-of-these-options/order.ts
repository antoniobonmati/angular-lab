import { Component, signal } from '@angular/core';

type Status = 'draft' | 'sent' | 'paid';

@Component({
  selector: 'app-order',
  template: `
    <button (click)="status.set('sent')" type="button" class="btn">Send</button>
    <button (click)="status.set('paid')" type="button" class="btn">Pay</button>
    @switch (status()) {
      @case ('draft') {
        <p>Not sent yet.</p>
      }
      @case ('sent') {
        <p>Waiting for payment.</p>
      }
    }
  `,
})
export class Order {
  readonly status = signal<Status>('draft');
}
