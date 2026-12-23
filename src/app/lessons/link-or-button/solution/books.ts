import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-books',
  template: '<h1>Books</h1><button type="button" (click)="done()">I’m done</button>',
})
export class Books {
  private readonly router = inject(Router);

  protected done() {
    this.router.navigateByUrl('/');
  }
}
