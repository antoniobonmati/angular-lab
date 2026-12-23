import { Component } from '@angular/core';

@Component({
  selector: 'app-recipes',
  template: `
    <ul>
      @for (recipe of recipes; track recipe) {
        <li>{{ recipe }}</li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: block;
    }

    ul {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
      gap: 1rem;
      padding: 0;
      list-style: none;
    }

    li {
      padding: 1rem;
      border: 1px solid;
      border-radius: 0.5rem;
    }
  `,
})
export class Recipes {
  protected readonly recipes = ['Pancakes', 'Tomato soup', 'Apple pie'];
}
