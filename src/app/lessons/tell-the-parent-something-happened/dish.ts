import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-dish',
  template: `
    <button (click)="liked.emit(name())" type="button" class="btn">Like {{ name() }}</button>
  `,
})
export class Dish {
  readonly name = input.required<string>();
  readonly liked = output<string>();
}
