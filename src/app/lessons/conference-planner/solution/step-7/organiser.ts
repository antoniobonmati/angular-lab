import { inject, Service, signal } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';

@Service()
export class Organiser {
  // A switch stands in for signing in. A real app asks its server who you are.
  readonly signedIn = signal(false);
}

/** Sends everybody else away, before the organiser's code is even downloaded. */
export const organisersOnly: CanMatchFn = () =>
  inject(Organiser).signedIn() || inject(Router).parseUrl('/organisers-only');
