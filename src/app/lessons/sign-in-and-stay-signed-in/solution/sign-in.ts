import { Component, inject, Service, signal } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';

const KEY = 'my-app-token';

@Service()
export class Session {
  readonly token = signal(localStorage.getItem(KEY));

  // Stands for your server, with one made-up account. A real app sends the name and password
  // to the server, which checks them, and an interceptor sends the token with each request.
  signIn(name: string, password: string): boolean {
    if (name !== 'demo' || password !== 'angular') return false;
    localStorage.setItem(KEY, 'made-up-token');
    this.token.set('made-up-token');
    return true;
  }

  signOut(): void {
    localStorage.removeItem(KEY);
    this.token.set(null);
  }
}

export const signedIn: CanActivateFn = () =>
  inject(Session).token() !== null || inject(Router).parseUrl('/sign-in');

@Component({
  selector: 'app-sign-in',
  template: `
    <input #name aria-label="Name" value="demo" />
    <input #password aria-label="Password" type="password" />
    <button type="button" (click)="signIn(name.value, password.value)">Sign in</button>
    <p role="alert">{{ error() }}</p>
  `,
})
export class SignInPage {
  private readonly session = inject(Session);
  private readonly router = inject(Router);
  protected readonly error = signal('');

  protected signIn(name: string, password: string): void {
    if (this.session.signIn(name, password)) this.router.navigateByUrl('/secret');
    else this.error.set('Wrong name or password.');
  }
}

@Component({
  selector: 'app-secret',
  template: `
    <p>Only you can see this.</p>
    <button type="button" (click)="signOut()">Sign out</button>
  `,
})
export class SecretPage {
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected signOut(): void {
    this.session.signOut();
    this.router.navigateByUrl('/sign-in');
  }
}

export const signInRoutes: Routes = [
  { path: 'sign-in', component: SignInPage },
  { path: 'secret', component: SecretPage, canActivate: [signedIn] },
];
