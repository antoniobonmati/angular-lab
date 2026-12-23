import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-wrong-addresses',
  imports: [RouterLink, RouterOutlet],
  template: `
    <nav aria-label="Demo pages">
      <a routerLink="/">Home</a>
      <a routerLink="/books">Books</a>
      <a routerLink="/boks">Boks (a typo)</a>
    </nav>
    <router-outlet />
  `,
  styleUrl: '../../lesson/demo-router/demo-shell.css',
})
export class App {}
