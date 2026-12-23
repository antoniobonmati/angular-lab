import { Component, inject } from '@angular/core';
import { Score } from './score';

@Component({
  selector: 'app-scoreboard',
  template: `
    <button type="button" (click)="score.add()">Point</button>
    <p>Points: {{ score.points() }}</p>
  `,
})
export class Scoreboard {
  protected readonly score = inject(Score);
}
