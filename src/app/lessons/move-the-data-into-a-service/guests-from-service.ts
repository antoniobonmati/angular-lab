import { Component, inject } from '@angular/core';
import { GuestList } from './guest-list';

@Component({
  selector: 'app-guests-from-service',
  template: `
    <button (click)="list.add()" type="button" class="btn">Add a guest</button>
    <ul>
      @for (name of list.names(); track name) {
        <li>{{ name }}</li>
      }
    </ul>
  `,
})
export class GuestsFromService {
  protected readonly list = inject(GuestList);
}
