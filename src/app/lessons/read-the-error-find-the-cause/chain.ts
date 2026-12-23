import { inject, InjectionToken, Service } from '@angular/core';

export const API_URL = new InjectionToken<string>('API_URL');
/** The names of what has been built, written down by each constructor. */
export const CREATED = new InjectionToken<string[]>('CREATED');

@Service({ autoProvided: false })
export class OrdersApi {
  readonly url = inject(API_URL);

  constructor() {
    inject(CREATED).push('OrdersApi');
  }
}

@Service({ autoProvided: false })
export class OrderStore {
  readonly api = inject(OrdersApi);

  constructor() {
    inject(CREATED).push('OrderStore');
  }
}
