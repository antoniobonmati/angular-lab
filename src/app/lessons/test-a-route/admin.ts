// The thing under test: an admin page behind a guard.
import { Component, inject, Service, signal } from '@angular/core';
import { Router, Routes } from '@angular/router';

@Service()
export class Session {
  readonly signedIn = signal(false);
}

export const signedInOnly = () => inject(Session).signedIn() || inject(Router).parseUrl('/sign-in');

@Component({
  selector: 'app-sign-in-page',
  host: { 'data-page': '' },
  template: '<p>Sign in</p>',
})
export class SignInPage {}

@Component({ selector: 'app-admin-page', host: { 'data-page': '' }, template: '<p>Admin</p>' })
export class AdminPage {}

export const adminRoutes: Routes = [
  { path: 'sign-in', component: SignInPage },
  { path: 'admin', component: AdminPage, canActivate: [signedInOnly] },
];
