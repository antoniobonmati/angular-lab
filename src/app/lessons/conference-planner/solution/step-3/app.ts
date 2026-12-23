import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <h3>Conference planner</h3>
    <nav aria-label="Planner">
      <a routerLink="/days/1" routerLinkActive="current" ariaCurrentWhenActive="page">Day 1</a>
      <a routerLink="/days/2" routerLinkActive="current" ariaCurrentWhenActive="page">Day 2</a>
      <a routerLink="/plan" routerLinkActive="current" ariaCurrentWhenActive="page">My plan</a>
    </nav>
    <router-outlet />
  `,
  styles: `
    nav {
      display: flex;
      flex-wrap: wrap;
      column-gap: 20px;
    }

    a {
      display: inline-block;
      padding-block: 10px;
    }

    .current {
      font-weight: 700;
    }
  `,
})
export class App {}
