import { Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink, Routes } from '@angular/router';

@Component({
  selector: 'app-recipe-page',
  imports: [RouterLink],
  template: `
    <h1>Recipe {{ id() }}</h1>
    <input #field aria-label="Note" [value]="note()" (input)="note.set(field.value)" />
    <a [routerLink]="['/recipes', next()]">Next</a>
  `,
})
export class RecipePage {
  readonly id = input.required<string>();
  protected readonly note = linkedSignal({ source: this.id, computation: () => '' });
  protected readonly next = computed(() => Number(this.id()) + 1);
}

export const recipeRoutes: Routes = [{ path: 'recipes/:id', component: RecipePage }];
