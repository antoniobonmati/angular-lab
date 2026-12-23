import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly website = 'https://angular.dev';
  protected readonly soldOut = true;
}
