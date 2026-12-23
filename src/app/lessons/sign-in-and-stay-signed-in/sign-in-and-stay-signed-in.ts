import { Component, DestroyRef, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { DemoApp } from '../../lesson/demo-router/demo-app';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { forgetToken, storedToken } from './account';
import { AccountApp, accountProviders } from './pages';

@Component({
  selector: 'app-sign-in-and-stay-signed-in',
  imports: [BuildIt, CodeSample, Experiment],
  templateUrl: './sign-in-and-stay-signed-in.html',
  styleUrls: ['../../lesson/lesson.css', './sign-in-and-stay-signed-in.css'],
  // Closing or reloading the tab destroys no component, so the token is removed here too.
  host: { '(window:pagehide)': 'forget()' },
})
export class SignInAndStaySignedIn {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('demo');
  private readonly demo = new DemoApp();
  /** Counts the runs, so that a run the switch or a later run replaced stays quiet. */
  private round = 0;

  protected readonly keep = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  protected readonly running = signal(false);
  /** What localStorage held at the last reload of the demo. */
  protected readonly stored = signal<string | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.forget());
  }

  protected forget(): void {
    forgetToken();
  }

  protected setKeep(keep: boolean): void {
    this.keep.set(keep);
    this.guess.set(null);
    this.reset();
  }

  private reset(): void {
    this.round++;
    this.demo.stop();
    this.forget();
    this.stored.set(null);
    this.result.set(null);
    this.running.set(false);
  }

  /** A new application at the private page, as F5 would start: new objects, same storage. */
  protected async reload() {
    this.stored.set(storedToken());
    return this.demo.start(this.stage().nativeElement, {
      root: AccountApp,
      providers: accountProviders(this.keep()),
      url: '/notes',
    });
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.reset();
    const round = this.round;
    this.running.set(true);

    // No token yet: the guard sends the demo to its sign-in page.
    const app = await this.reload();
    if (!app || round !== this.round) return;
    const stage = this.stage().nativeElement;
    stage.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await app.whenStable();
    if (round !== this.round) return;

    if (!(await this.reload()) || round !== this.round) return;
    this.running.set(false);
    // A form here means the password is asked for again.
    this.result.set({ guess, count: stage.querySelector('form') ? 1 : 0 });
    this.progress.complete(this.slug());
  }

  protected readonly sessionCode = `@Service()
export class Session {
  private readonly http = inject(HttpClient);
  readonly token = signal(localStorage.getItem('token'));

  signIn(name: string, password: string) {
    return this.http.post<{ token: string }>('/api/session', { name, password }).pipe(
      tap(({ token }) => {
        this.token.set(token);
        localStorage.setItem('token', token);
      }),
    );
  }

  signOut(): void {
    this.token.set(null);
    localStorage.removeItem('token');
  }
}`;

  protected readonly interceptorCode = `export const sendToken: HttpInterceptorFn = (req, next) => {
  const token = inject(Session).token();
  // Only to your own server.
  if (!token || !req.url.startsWith('/api/')) return next(req);
  return next(req.clone({ setHeaders: { Authorization: \`Bearer \${token}\` } }));
};

// provideHttpClient(withInterceptors([sendToken]))`;

  protected readonly guardCode = `export const signedIn: CanActivateFn = () =>
  inject(Session).token() !== null || inject(Router).parseUrl('/sign-in');

// { path: 'notes', canActivate: [signedIn], component: NotesPage }`;

  // The "Now build it" solution: the source of solution/sign-in.ts, which build-it.spec.ts runs.
  protected readonly solutionCode = `import { Component, inject, Service, signal } from '@angular/core';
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
  template: \`
    <input #name aria-label="Name" value="demo" />
    <input #password aria-label="Password" type="password" />
    <button type="button" (click)="signIn(name.value, password.value)">Sign in</button>
    <p role="alert">{{ error() }}</p>
  \`,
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
  template: \`
    <p>Only you can see this.</p>
    <button type="button" (click)="signOut()">Sign out</button>
  \`,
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
];`;
}
