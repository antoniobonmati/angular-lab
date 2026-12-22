import { Component } from '@angular/core';
import { Score } from './score';

@Component({
  selector: 'app-scores',
  imports: [Score],
  template: `
    <app-score class="winner">Ana: 31</app-score>
    <app-score>Ben: 24</app-score>
    <app-score>Caz: 18</app-score>
  `,
  styles: `
    app-score {
      display: block;
    }

    .winner {
      --score-size: 2rem;
    }
  `,
})
export class Scores {}
