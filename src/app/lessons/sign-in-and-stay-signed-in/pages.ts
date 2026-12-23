// The demo's two pages: sign in, and private notes behind the guard.
import { httpResource, provideHttpClient, withInterceptors } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { provideRouter, Router, RouterOutlet, Routes } from '@angular/router';
import { ACCOUNT, fakeAccounts, KEEP_TOKEN, sendToken, Session, signedIn } from './account';

@Component({
  selector: 'app-sign-in-page',
  template: `
    <form (submit)="$event.preventDefault(); signIn(name.value, password.value)">
      <label for="account-name">Name</label>
      <input #name id="account-name" autocomplete="off" [value]="account.name" />
      <label for="account-password">Password (made up)</label>
      <input
        #password
        id="account-password"
        type="text"
        autocomplete="off"
        [value]="account.password"
      />
      <button type="submit" class="btn">Sign in</button>
    </form>
    <p class="error" role="alert">{{ error() }}</p>
  `,
  styleUrl: '../when-should-the-error-appear/demo-form.css',
})
class SignInPage {
  private readonly session = inject(Session);
  private readonly router = inject(Router);
  protected readonly account = ACCOUNT;
  protected readonly error = signal('');

  protected signIn(name: string, password: string): void {
    this.session.signIn(name, password).subscribe({
      next: () => this.router.navigateByUrl('/notes'),
      error: () => this.error.set('Wrong name or password.'),
    });
  }
}

@Component({
  selector: 'app-notes-page',
  template: `
    <p><b>Private notes</b></p>
    <ul>
      @for (note of notes.value(); track note) {
        <li>{{ note }}</li>
      }
    </ul>
    <button type="button" class="btn" (click)="signOut()">Sign out</button>
  `,
  styleUrl: '../when-should-the-error-appear/demo-form.css',
})
class NotesPage {
  private readonly session = inject(Session);
  private readonly router = inject(Router);
  protected readonly notes = httpResource<string[]>(() => '/api/private', { defaultValue: [] });

  protected signOut(): void {
    this.session.signOut();
    this.router.navigateByUrl('/sign-in');
  }
}

@Component({
  selector: 'app-account-app',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class AccountApp {}

const routes: Routes = [
  { path: 'sign-in', component: SignInPage },
  { path: 'notes', canActivate: [signedIn], component: NotesPage },
];

export const accountProviders = (keep: boolean) => [
  provideRouter(routes),
  provideHttpClient(withInterceptors([sendToken, fakeAccounts])),
  { provide: KEEP_TOKEN, useValue: keep },
];
