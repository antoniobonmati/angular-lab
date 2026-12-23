import { Component, inject } from '@angular/core';
import { Favourites } from './favourites';

@Component({
  selector: 'app-add-book',
  template: '<button type="button" (click)="favourites.add(\'Dune\')">Add Dune</button>',
})
export class AddBook {
  protected readonly favourites = inject(Favourites);
}
