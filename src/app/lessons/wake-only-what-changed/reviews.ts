import { afterNextRender, Component, signal } from '@angular/core';

@Component({
  selector: 'app-reviews',
  template: `
    <p>“Fresh, and not bitter.”</p>
    <button type="button" (click)="like()">Helpful ({{ likes() }})</button>
  `,
})
export class Reviews {
  protected readonly likes = signal(0);

  constructor() {
    // Never runs on the server, so this line marks the moment the block wakes.
    afterNextRender(() => console.log('Reviews woke up'));
  }

  protected like(): void {
    this.likes.update((likes) => likes + 1);
  }
}
