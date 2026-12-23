// Three pages. Home is in the lesson's own file; Reports and Settings each have a file of their
// own, which the browser downloads when the router first asks for it.
import { Component, inject, Service, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Routes } from '@angular/router';

/** The loadComponent functions the router has called, in order. One for each run of the demo. */
@Service({ autoProvided: false })
export class LoadLog {
  readonly lines = signal<readonly string[]>([]);

  add(name: string): void {
    this.lines.update((lines) => [...lines, name]);
  }
}

@Component({
  selector: 'app-home-page',
  host: { 'data-page': '' },
  template: '<p><b>Home</b>: loaded with the demo.</p>',
})
export class HomePage {}

export const libraryRoutes: () => Routes = () => [
  { path: '', component: HomePage },
  {
    path: 'reports',
    loadComponent: () => {
      inject(LoadLog).add('Reports');
      return import('./reports-page').then((m) => m.ReportsPage);
    },
  },
  {
    path: 'settings',
    loadComponent: () => {
      inject(LoadLog).add('Settings');
      return import('./settings-page').then((m) => m.SettingsPage);
    },
  },
];

@Component({
  selector: 'app-demo-library',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  host: { 'data-demo': '' },
  template: `
    <nav aria-label="Demo pages">
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
        Home
      </a>
      <a routerLink="/reports" routerLinkActive="active">Reports</a>
      <a routerLink="/settings" routerLinkActive="active">Settings</a>
    </nav>
    <router-outlet />
    <div data-loads>
      <p>loadComponent ran for: {{ log.lines().length ? '' : 'nothing yet' }}</p>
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
export class DemoLibrary {
  protected readonly log = inject(LoadLog);
}
