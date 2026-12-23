import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({ selector: 'app-home', template: '<p><b>Home</b></p>' })
export class Home {}

@Component({ selector: 'app-books', template: '<p><b>Books</b></p>' })
export class Books {}

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: '<p><b>Page not found</b></p><p><a routerLink="/">Go to Home</a></p>',
  styleUrl: '../../lesson/demo-router/demo-shell.css',
})
export class NotFound {}
