// The demo's sign-in: a session with a token, an interceptor that sends it, a guard, and a
// made-up server with one made-up account.
import {
  HttpClient,
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpResponse,
} from '@angular/common/http';
import { inject, InjectionToken, Service, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { of, tap, throwError } from 'rxjs';

/** The only account there is. It is made up, and so is its token. */
export const ACCOUNT = { name: 'demo', password: 'angular-lab' };
const TOKEN = 'made-up-token';

/** Where the lesson puts the token in the browser. The lesson removes it again. */
export const TOKEN_KEY = 'angular-lab:demo-token';
export const KEEP_TOKEN = new InjectionToken<boolean>('keep the token', { factory: () => false });

export function storedToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    // Storage is blocked.
    return null;
  }
}

export function forgetToken(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage is blocked, so nothing was kept.
  }
}

@Service()
export class Session {
  private readonly http = inject(HttpClient);
  private readonly keep = inject(KEEP_TOKEN);
  readonly token = signal(this.keep ? storedToken() : null);

  signIn(name: string, password: string) {
    return this.http.post<{ token: string }>('/api/session', { name, password }).pipe(
      tap(({ token }) => {
        this.token.set(token);
        if (this.keep) {
          try {
            localStorage.setItem(TOKEN_KEY, token);
          } catch {
            // Storage is blocked: signed in until the page is reloaded.
          }
        }
      }),
    );
  }

  signOut(): void {
    this.token.set(null);
    forgetToken();
  }
}

export const sendToken: HttpInterceptorFn = (req, next) => {
  const token = inject(Session).token();
  // Only to the app's own server: nobody else may see the token.
  if (!token || !req.url.startsWith('/api/')) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};

/** The made-up server. A real one does these checks where nobody can change them. */
export const fakeAccounts: HttpInterceptorFn = (req, next) => {
  const refuse = () => throwError(() => new HttpErrorResponse({ status: 401, url: req.url }));
  if (req.url === '/api/session') {
    const { name, password } = req.body as Record<string, string>;
    return name === ACCOUNT.name && password === ACCOUNT.password
      ? of(new HttpResponse({ status: 200, body: { token: TOKEN } }))
      : refuse();
  }
  if (req.url === '/api/private') {
    return req.headers.get('Authorization') === `Bearer ${TOKEN}`
      ? of(new HttpResponse({ status: 200, body: ['The spare key is under the mat.'] }))
      : refuse();
  }
  return next(req);
};

export const signedIn: CanActivateFn = () =>
  inject(Session).token() !== null || inject(Router).parseUrl('/sign-in');
