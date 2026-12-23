import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-fruit-list',
  imports: [RouterLink],
  template: `
    <nav aria-label="Colour">
      <a routerLink="." [queryParams]="{}">All</a>
      <a routerLink="." [queryParams]="{ colour: 'red' }">Red</a>
      <a routerLink="." [queryParams]="{ colour: 'yellow' }">Yellow</a>
    </nav>
    <ul>
      @for (fruit of shown(); track fruit.name) {
        <li>{{ fruit.name }}</li>
      }
    </ul>
  `,
})
export class FruitList {
  readonly colour = input<string>();
  private readonly fruits = [
    { name: 'Cherry', colour: 'red' },
    { name: 'Banana', colour: 'yellow' },
    { name: 'Strawberry', colour: 'red' },
    { name: 'Lemon', colour: 'yellow' },
  ];
  readonly shown = computed(() => {
    const colour = this.colour();
    return colour ? this.fruits.filter((fruit) => fruit.colour === colour) : this.fruits;
  });
}
