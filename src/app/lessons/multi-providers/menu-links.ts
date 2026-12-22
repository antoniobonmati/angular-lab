import { InjectionToken, Provider } from '@angular/core';

export const MENU_LINKS = new InjectionToken<readonly string[]>('MENU_LINKS');

// Add these to the providers in app.config.ts.
export const MAIN_LINKS: Provider[] = [
  { provide: MENU_LINKS, useValue: 'Home', multi: true },
  { provide: MENU_LINKS, useValue: 'Help', multi: true },
];
