import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-menu',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <nav aria-label="Demo menu">
      <a routerLink="/books" routerLinkActive="active" ariaCurrentWhenActive="page">Books link</a>
      <button type="button" class="btn" (click)="openBooks()">Books button</button>
    </nav>
    <router-outlet />
  `,
  styleUrl: '../../lesson/demo-router/demo-shell.css',
})
export class App {
  private readonly router = inject(Router);

  protected openBooks() {
    this.router.navigateByUrl('/books');
  }
}
