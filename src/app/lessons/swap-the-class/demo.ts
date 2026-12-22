// A shop with an audit screen and a checkout. The checkout asks for Logger; one of two provider
// recipes says what that name means there.
import { Component, computed, inject, input, Service, viewChild } from '@angular/core';
import { Logger } from './logger';

@Service()
export class AuditLogger extends Logger {}

@Component({
  selector: 'app-audit-screen',
  host: { 'data-part': 'audit' },
  templateUrl: './audit-screen.html',
  styleUrl: './shop-part.css',
})
export class AuditScreen {
  readonly logger = inject(AuditLogger);
}

/** What both checkouts share: it only knows the name Logger. */
@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.html',
  styleUrl: './shop-part.css',
})
export class Checkout {
  readonly logger = inject(Logger);

  pay(): void {
    this.logger.log(`Paid order ${this.logger.lines().length + 1}`);
  }
}

@Component({
  selector: 'app-checkout-class',
  host: { 'data-part': 'checkout' },
  providers: [{ provide: Logger, useClass: AuditLogger }],
  templateUrl: './checkout.html',
  styleUrl: './shop-part.css',
})
export class CheckoutWithClass extends Checkout {}

@Component({
  selector: 'app-checkout-existing',
  host: { 'data-part': 'checkout' },
  providers: [{ provide: Logger, useExisting: AuditLogger }],
  templateUrl: './checkout.html',
  styleUrl: './shop-part.css',
})
export class CheckoutWithExisting extends Checkout {}

/** The top of the demo: it provides AuditLogger where root would, afresh for every run. */
@Component({
  selector: 'app-shop',
  imports: [AuditScreen, CheckoutWithClass, CheckoutWithExisting],
  providers: [AuditLogger],
  template: `
    <app-audit-screen />
    @if (existing()) {
      <app-checkout-existing #checkout />
    } @else {
      <app-checkout-class #checkout />
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: 12px;
    }
  `,
})
export class Shop {
  readonly existing = input.required<boolean>();
  private readonly audit = viewChild(AuditScreen);
  private readonly checkout = viewChild<Checkout>('checkout');

  /** How many different AuditLogger objects the two parts received. */
  readonly loggers = computed(() => {
    const audit = this.audit();
    const checkout = this.checkout();
    return audit && checkout && new Set([audit.logger, checkout.logger]).size;
  });
}
