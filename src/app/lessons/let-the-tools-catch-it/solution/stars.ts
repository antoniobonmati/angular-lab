import { Component, input } from '@angular/core';

@Component({
  selector: 'app-stars',
  template: '{{ rating().toFixed(1) }} stars',
})
export class Stars {
  readonly rating = input.required<number>();
}
