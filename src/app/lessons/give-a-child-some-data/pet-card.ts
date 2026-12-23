import { Component, input } from '@angular/core';

@Component({
  selector: 'app-pet-card',
  template: '<p>This is {{ name() }}.</p>',
})
export class PetCard {
  readonly name = input('a secret');
}
