import { Component } from '@angular/core';

@Component({
  selector: 'app-plain-count',
  template: `
    <p>Plain field: {{ count }}</p>
    <button (click)="add()" type="button" class="btn">Add one to the field</button>
  `,
})
export class PlainCount {
  count = 0;

  add() {
    this.count = this.count + 1;
  }

  threeLater() {
    setTimeout(() => (this.count = 3), 500);
  }
}
