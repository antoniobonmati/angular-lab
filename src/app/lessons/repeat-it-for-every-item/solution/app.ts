import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly tasks = signal([
    { id: 1, title: 'Water the plants' },
    { id: 2, title: 'Call Grandma' },
  ]);
}
