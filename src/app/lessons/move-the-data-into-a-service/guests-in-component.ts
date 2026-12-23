import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-guests-in-component',
  template: `
    <button (click)="add()" type="button" class="btn">Add a guest</button>
    <ul>
      @for (name of names(); track name) {
        <li>{{ name }}</li>
      }
    </ul>
  `,
})
export class GuestsInComponent {
  readonly names = signal(['Ana', 'Ben']);

  add() {
    this.names.update((names) => [...names, `Guest ${names.length + 1}`]);
  }
}
