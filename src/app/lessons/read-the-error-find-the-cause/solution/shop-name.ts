import { inject, InjectionToken, Service } from '@angular/core';

export const SHOP_NAME = new InjectionToken<string>('SHOP_NAME');

@Service()
export class TitleStore {
  readonly title = inject(SHOP_NAME);
}
