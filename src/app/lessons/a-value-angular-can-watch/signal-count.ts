import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-signal-count',
  template: '<p>Signal: {{ count() }}</p>',
})
export class SignalCount {
  readonly count = signal(0);

  threeLater() {
    setTimeout(() => this.count.set(3), 500);
  }
}
