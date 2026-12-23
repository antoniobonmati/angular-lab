import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-two-pages',
  imports: [RouterLink, RouterOutlet],
  template: `
    <label>Box in App <input autocomplete="off" /></label>
    <nav aria-label="Demo pages">
      <a routerLink="/">Home</a>
      <a routerLink="/about">About</a>
    </nav>
    <router-outlet />
  `,
  styleUrls: ['../../lesson/demo-router/demo-shell.css', './demo-page.css'],
})
export class App {}
