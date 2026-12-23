import { SHOP_NAME } from './shop-name';

// The fix: add this to the providers in app.config.ts.
export const shopName = { provide: SHOP_NAME, useValue: 'The corner bookshop' };
