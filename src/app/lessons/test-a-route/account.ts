import { Component, inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';

@Component({ selector: 'app-start-page', template: '<h1>Home</h1>' })
export class StartPage {}

@Component({ selector: 'app-account-page', template: '<h1>Account</h1>' })
export class AccountPage {}

/** Only your own account. “7” stands in for the id of the signed-in user. */
export const ownerOnly: CanActivateFn = (route) =>
  route.paramMap.get('id') === '7' || inject(Router).parseUrl('/');

export const accountRoutes: Routes = [
  { path: '', component: StartPage },
  { path: 'account/:id', component: AccountPage, canActivate: [ownerOnly] },
];
