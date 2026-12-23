import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-counter',
  template: `
    <button (click)="add()" type="button" class="btn">Add one</button>
    <p>Runs of add(): {{ count() }}</p>
  `,
})
export class Counter {
  readonly count = signal(0);

  add() {
    this.count.set(this.count() + 1);
  }
}
