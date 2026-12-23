// An admin area in its own lazy files, and a guard that sends signed-out visitors away.
import { Component, computed, inject, Service, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, Routes } from '@angular/router';

@Service({ autoProvided: false })
export class Session {
  readonly signedIn = signal(false);
}

/** The loaders the router has called, in order. One for each run of the demo. */
@Service({ autoProvided: false })
export class LoadLog {
  readonly lines = signal<readonly string[]>([]);

  add(name: string): void {
    this.lines.update((lines) => [...lines, name]);
  }
}

export const signedInOnly = () => inject(Session).signedIn() || inject(Router).parseUrl('/sign-in');

@Component({
  selector: 'app-home-page',
  host: { 'data-page': '' },
  template: '<p><b>Home</b>: anyone may be here.</p>',
})
export class HomePage {}

@Component({
  selector: 'app-sign-in-page',
  host: { 'data-page': '' },
  template: `
    <p><b>Sign in</b>: you were sent here.</p>
    <button type="button" class="btn" (click)="signIn()">Sign in and open Admin</button>
  `,
})
export class SignInPage {
  private readonly session = inject(Session);
  private readonly router = inject(Router);

  protected signIn(): void {
    this.session.signedIn.set(true);
    void this.router.navigateByUrl('/admin');
  }
}

export function guardedRoutes(useCanMatch: boolean): Routes {
  return [
    { path: '', component: HomePage },
    { path: 'sign-in', component: SignInPage },
    {
      path: 'admin',
      ...(useCanMatch ? { canMatch: [signedInOnly] } : { canActivate: [signedInOnly] }),
      loadChildren: () => {
        inject(LoadLog).add('loadChildren');
        return import('./admin-routes').then((m) => m.adminRoutes);
      },
    },
  ];
}

@Component({
  selector: 'app-demo-site',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  host: { 'data-demo': '' },
  template: `
    <nav aria-label="Demo site">
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
        Home
      </a>
      <a routerLink="/admin" routerLinkActive="active">Admin</a>
    </nav>
    <p>
      Address in the demo: <code data-address>{{ address() }}</code>
    </p>
    <router-outlet />
    <div data-loads>
      <p>Loaders that ran: {{ log.lines().length ? '' : 'none' }}</p>
      <ol>
        @for (name of log.lines(); track $index) {
          <li>{{ name }}</li>
        }
      </ol>
    </div>
  `,
  styleUrl: '../../lesson/demo-router/demo-shell.css',
  styles: `
    ol {
      margin: 0;
      padding-left: 24px;
    }
  `,
})
export class DemoSite {
  private readonly router = inject(Router);
  protected readonly log = inject(LoadLog);
  protected readonly address = computed(() =>
    this.router.lastSuccessfulNavigation()?.finalUrl?.toString(),
  );
}
