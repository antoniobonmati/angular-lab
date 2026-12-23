import { Component, signal } from '@angular/core';
import { PetCard } from './pet-card';

@Component({
  selector: 'app-pets',
  imports: [PetCard],
  template: `
    <app-pet-card [name]="dog()" />
    <app-pet-card name="dog" />
    <app-pet-card />
    <button (click)="dog.set('Bella')" type="button" class="btn">Rename the dog</button>
  `,
})
export class Pets {
  readonly dog = signal('Rex');
}
