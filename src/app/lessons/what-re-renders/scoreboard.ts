import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-score-card',
  template: '<p>Points: {{ score().points }}</p>',
})
export class ScoreCard {
  readonly score = input.required<{ points: number }>();
}

@Component({
  selector: 'app-scoreboard',
  imports: [ScoreCard],
  template: `
    <app-score-card [score]="score()" />
    <button type="button" (click)="addPoint()">Add a point</button>
  `,
})
export class Scoreboard {
  readonly score = signal({ points: 0 });

  addPoint(): void {
    // A new object: the card gets an input that is not the one it has.
    this.score.update((score) => ({ ...score, points: score.points + 1 }));
  }
}
