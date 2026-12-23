import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly likes = signal(0);

  protected like() {
    this.likes.set(this.likes() + 1);
  }
}
