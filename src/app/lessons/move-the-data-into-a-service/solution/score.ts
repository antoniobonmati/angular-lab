import { Service, signal } from '@angular/core';

@Service()
export class Score {
  readonly points = signal(0);

  add() {
    this.points.update((points) => points + 1);
  }
}
