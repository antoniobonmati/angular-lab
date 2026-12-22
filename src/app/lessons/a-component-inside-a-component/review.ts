import { Component } from '@angular/core';
import { Star } from './star';

@Component({
  selector: 'app-review',
  imports: [Star],
  template: `
    <p>A good film</p>
    <app-star />
    <app-star />
    <app-star />
  `,
})
export class Review {}
