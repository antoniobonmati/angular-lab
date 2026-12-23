import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <h3>Page not found</h3>
    <p><a routerLink="/">All books</a></p>
  `,
})
export class NotFound {}
