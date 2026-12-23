import { Component, signal } from '@angular/core';
import { Dish } from './dish';

@Component({
  selector: 'app-menu',
  imports: [Dish],
  template: `
    <app-dish name="Soup" (liked)="like($event)" />
    <app-dish name="Salad" />
    <p>Likes: {{ likes() }}</p>
    <p>Last liked: {{ last() }}</p>
  `,
})
export class Menu {
  readonly likes = signal(0);
  readonly last = signal('nothing yet');

  like(dish: string) {
    this.likes.update((likes) => likes + 1);
    this.last.set(dish);
  }
}
