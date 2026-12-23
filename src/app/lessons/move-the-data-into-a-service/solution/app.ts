import { Component, signal } from '@angular/core';
import { Scoreboard } from './scoreboard';

@Component({
  selector: 'app-root',
  imports: [Scoreboard],
  templateUrl: './app.html',
})
export class App {
  protected readonly shown = signal(true);
}
