import { Component } from '@angular/core';

@Component({
  selector: 'app-score',
  template: `<span class="score"><ng-content /></span>`,
  styles: `
    .score {
      font-size: var(--score-size, 1rem);
    }
  `,
})
export class Score {}
