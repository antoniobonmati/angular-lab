import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly message = signal('Not sent.');

  protected send() {
    this.message.set('Sending…');
    setTimeout(() => this.message.set('Sent.'), 1000);
  }
}
