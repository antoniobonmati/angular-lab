import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-books',
  imports: [RouterLink],
  template: '<p><b>Books</b></p><p><a routerLink="/">Back home</a></p>',
  styleUrl: '../../lesson/demo-router/demo-shell.css',
})
export class Books {}
