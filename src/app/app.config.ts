import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The first page is already prerendered; only page changes are animated.
    provideRouter(routes, withViewTransitions({ skipInitialTransition: true })),
    provideClientHydration(),
  ],
};
