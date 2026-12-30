// The visitor's app.config.ts: the one place that says which way.
import { ApplicationConfig } from '@angular/core';
import { POLL_LIVE } from './live';

// app.config.ts
export const appConfig: ApplicationConfig = {
  // Keep the providers your project already has, and add one of the three.
  providers: [POLL_LIVE], // or SSE_LIVE, or WS_LIVE
};
